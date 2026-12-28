use crate::core::error::FerrumResult;
use crate::pc_cleaner::domain::{DuplicateFileEntry, DuplicateGroup, DuplicateScanReport};
use crate::shared::file_category::classify_path;
use crate::shared::path_utils::{expand_and_resolve, is_virtual_linux_mount, modified_ms};
use jwalk::WalkDir;
use rayon::prelude::*;
use std::collections::HashMap;
use std::fs::{self, File};
use std::io::{Read, Seek, SeekFrom};
use std::path::{Path, PathBuf};
use std::time::Instant;

const PARTIAL_WINDOW: usize = 8 * 1024;
const FULL_BUFFER: usize = 64 * 1024;

fn partial_blake3(path: &Path, file_size: u64) -> Option<blake3::Hash> {
    let mut file = File::open(path).ok()?;
    let mut hasher = blake3::Hasher::new();
    let mut buf = vec![0u8; PARTIAL_WINDOW];

    let head_read = file.read(&mut buf).ok()?;
    hasher.update(&buf[..head_read]);

    if file_size > PARTIAL_WINDOW as u64 {
        let seek_pos = file_size.saturating_sub(PARTIAL_WINDOW as u64);
        if file.seek(SeekFrom::Start(seek_pos)).is_ok() {
            if let Ok(tail_read) = file.read(&mut buf) {
                hasher.update(&buf[..tail_read]);
            }
        }
    }

    hasher.update(&file_size.to_le_bytes());
    Some(hasher.finalize())
}

fn full_blake3(path: &Path) -> Option<String> {
    let mut file = File::open(path).ok()?;
    let mut hasher = blake3::Hasher::new();
    let mut buf = vec![0u8; FULL_BUFFER];

    loop {
        let n = file.read(&mut buf).ok()?;
        if n == 0 {
            break;
        }
        hasher.update(&buf[..n]);
    }

    Some(hasher.finalize().to_hex().to_string())
}

pub fn scan_duplicates(raw_root: &str, min_size_bytes: u64) -> FerrumResult<DuplicateScanReport> {
    let started = Instant::now();
    let root = expand_and_resolve(raw_root)?;
    let threshold = min_size_bytes.max(1);

    // Stage 1: group by exact file size (skipping noisy dev/vcs folders)
    let mut by_size: HashMap<u64, Vec<PathBuf>> = HashMap::new();

    for entry in WalkDir::new(&root)
        .skip_hidden(false)
        .follow_links(false)
        .process_read_dir(|_depth, _path, _state, children| {
            children.retain(|child_res| {
                let Ok(child) = child_res else {
                    return false;
                };
                let path = child.path();
                if is_virtual_linux_mount(&path) {
                    return false;
                }
                if child.file_type().is_dir() {
                    if let Some(name) = path.file_name().and_then(|n| n.to_str()) {
                        if matches!(
                            name,
                            ".git" | "node_modules" | "target" | ".cargo" | ".rustup" | ".cache"
                        ) {
                            return false;
                        }
                    }
                }
                true
            });
        })
    {
        let Ok(entry) = entry else {
            continue;
        };
        if entry.file_type().is_dir() || entry.file_type().is_symlink() {
            continue;
        }
        let Ok(meta) = entry.metadata() else {
            continue;
        };
        let len = meta.len();
        if len >= threshold {
            by_size.entry(len).or_default().push(entry.path());
        }
    }

    // Stage 2: parallel partial hash (head 8KB + tail 8KB) for size collisions
    let size_candidates: Vec<(u64, PathBuf)> = by_size
        .into_iter()
        .filter(|(_, paths)| paths.len() >= 2)
        .flat_map(|(size, paths)| paths.into_iter().map(move |p| (size, p)))
        .collect();

    let partial_hashed: Vec<((u64, blake3::Hash), PathBuf)> = size_candidates
        .into_par_iter()
        .filter_map(|(size, path)| partial_blake3(&path, size).map(|h| ((size, h), path)))
        .collect();

    let mut by_partial: HashMap<(u64, blake3::Hash), Vec<PathBuf>> = HashMap::new();
    for (key, path) in partial_hashed {
        by_partial.entry(key).or_default().push(path);
    }

    // Stage 3: parallel full BLAKE3 cryptographic hash for partial-hash collisions
    let full_candidates: Vec<(u64, PathBuf)> = by_partial
        .into_iter()
        .filter(|(_, paths)| paths.len() >= 2)
        .flat_map(|((size, _), paths)| paths.into_iter().map(move |p| (size, p)))
        .collect();

    let full_hashed: Vec<((u64, String), PathBuf)> = full_candidates
        .into_par_iter()
        .filter_map(|(size, path)| full_blake3(&path).map(|h| ((size, h), path)))
        .collect();

    let mut by_full: HashMap<(u64, String), Vec<PathBuf>> = HashMap::new();
    for (key, path) in full_hashed {
        by_full.entry(key).or_default().push(path);
    }

    let mut groups: Vec<DuplicateGroup> = by_full
        .into_iter()
        .filter(|(_, paths)| paths.len() >= 2)
        .map(|((file_size, hash), mut paths)| {
            paths.sort();
            let category = paths
                .first()
                .map(|p| classify_path(p, None))
                .unwrap_or(crate::shared::file_category::FileCategory::Other);
            let files: Vec<DuplicateFileEntry> = paths
                .into_iter()
                .map(|p| {
                    let mod_ms = fs::metadata(&p).map(|m| modified_ms(&m)).unwrap_or(0);
                    let name = p
                        .file_name()
                        .map(|n| n.to_string_lossy().to_string())
                        .unwrap_or_default();
                    DuplicateFileEntry {
                        name,
                        path: p.display().to_string(),
                        modified_ms: mod_ms,
                    }
                })
                .collect();
            let reclaimable_bytes =
                file_size.saturating_mul((files.len().saturating_sub(1)) as u64);

            DuplicateGroup {
                hash: hash.chars().take(16).collect(),
                file_size,
                reclaimable_bytes,
                category,
                files,
            }
        })
        .collect();

    groups.sort_by(|a, b| b.reclaimable_bytes.cmp(&a.reclaimable_bytes));
    groups.truncate(200);

    let total_groups = groups.len();
    let total_duplicate_files: usize = groups.iter().map(|g| g.files.len()).sum();
    let reclaimable_bytes: u64 = groups.iter().map(|g| g.reclaimable_bytes).sum();

    Ok(DuplicateScanReport {
        root_path: root.display().to_string(),
        total_groups,
        total_duplicate_files,
        reclaimable_bytes,
        scan_duration_ms: started.elapsed().as_millis() as u64,
        groups,
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::tempdir;

    #[test]
    fn finds_exact_duplicates_and_rejects_same_size_different_middle() {
        let dir = tempdir().expect("tempdir");
        let root = dir.path();

        let mut payload_a = vec![42u8; 32 * 1024];
        let payload_b = payload_a.clone();
        let mut payload_diff = payload_a.clone();
        // Mutate a single byte in the middle (outside head/tail 8KB partial window!)
        payload_diff[16 * 1024] = 99;
        payload_a[0] = 42;

        fs::write(root.join("copy1.bin"), &payload_a).expect("write 1");
        fs::write(root.join("copy2.bin"), &payload_b).expect("write 2");
        fs::write(root.join("different_middle.bin"), &payload_diff).expect("write 3");

        let report = scan_duplicates(&root.display().to_string(), 1024).expect("scan dups");
        assert_eq!(report.total_groups, 1);
        assert_eq!(report.groups[0].files.len(), 2);
        assert_eq!(report.reclaimable_bytes, 32 * 1024);
    }
}
