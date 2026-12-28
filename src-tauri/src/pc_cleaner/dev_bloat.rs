use crate::core::error::FerrumResult;
use crate::pc_cleaner::domain::{DevBloatItem, DevBloatReport};
use crate::shared::path_utils::{days_since, expand_and_resolve, is_virtual_linux_mount};
use jwalk::WalkDir;
use rayon::prelude::*;
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex};
use std::time::{Instant, SystemTime};

fn detect_bloat_kind(dir_path: &Path) -> Option<(&'static str, Option<&'static str>)> {
    let name = dir_path.file_name()?.to_str()?;
    let parent = dir_path.parent()?;

    match name {
        "target" if parent.join("Cargo.toml").exists() => Some(("Rust target", Some("Cargo.toml"))),
        "node_modules" if parent.join("package.json").exists() => {
            Some(("Node modules", Some("package.json")))
        }
        ".next" if parent.join("package.json").exists() => {
            Some(("Next.js build", Some("package.json")))
        }
        ".nuxt" if parent.join("package.json").exists() => {
            Some(("Nuxt build", Some("package.json")))
        }
        ".turbo" if parent.join("package.json").exists() => {
            Some(("Turborepo cache", Some("package.json")))
        }
        ".parcel-cache" if parent.join("package.json").exists() => {
            Some(("Parcel cache", Some("package.json")))
        }
        ".svelte-kit" if parent.join("package.json").exists() => {
            Some(("SvelteKit cache", Some("package.json")))
        }
        "dist" if parent.join("package.json").exists() => {
            Some(("Frontend dist", Some("package.json")))
        }
        "build"
            if parent.join("package.json").exists()
                || parent.join("build.gradle").exists()
                || parent.join("build.gradle.kts").exists() =>
        {
            Some(("Build output", Some("package.json")))
        }
        "__pycache__" => Some(("Python cache", None)),
        ".pytest_cache" | ".mypy_cache" => Some(("Python tool cache", None)),
        ".venv" | "venv"
            if parent.join("pyproject.toml").exists()
                || parent.join("requirements.txt").exists() =>
        {
            Some(("Python venv", Some("pyproject.toml")))
        }
        ".gradle"
            if parent.join("build.gradle").exists() || parent.join("build.gradle.kts").exists() =>
        {
            Some(("Gradle cache", Some("build.gradle")))
        }
        _ => None,
    }
}

fn dir_size_and_files(path: &Path) -> (u64, usize) {
    let mut total = 0u64;
    let mut count = 0usize;
    for entry in WalkDir::new(path)
        .skip_hidden(false)
        .follow_links(false)
        .into_iter()
        .flatten()
    {
        if entry.file_type().is_dir() || entry.file_type().is_symlink() {
            continue;
        }
        if let Ok(meta) = entry.metadata() {
            total = total.saturating_add(meta.len());
            count += 1;
        }
    }
    (total, count)
}

fn project_last_touch(project_dir: &Path, manifest: Option<&str>) -> u64 {
    let mut newest: Option<SystemTime> = fs::metadata(project_dir)
        .ok()
        .and_then(|m| m.modified().ok());

    if let Some(manifest_name) = manifest {
        if let Ok(meta) = fs::metadata(project_dir.join(manifest_name)) {
            if let Ok(mtime) = meta.modified() {
                newest = Some(match newest {
                    Some(prev) if prev > mtime => prev,
                    _ => mtime,
                });
            }
        }
    }

    newest.map(days_since).unwrap_or(0)
}

type BloatCandidate = (PathBuf, &'static str, Option<&'static str>);

pub fn scan_dev_bloat(raw_root: &str) -> FerrumResult<DevBloatReport> {
    let started = Instant::now();
    let root = expand_and_resolve(raw_root)?;

    let detected: Arc<Mutex<Vec<BloatCandidate>>> = Arc::new(Mutex::new(Vec::new()));
    let detected_ref = Arc::clone(&detected);

    for _ in WalkDir::new(&root)
        .skip_hidden(false)
        .follow_links(false)
        .max_depth(8)
        .process_read_dir(move |_depth, _path, _state, children| {
            for child in children.iter_mut().flatten() {
                let child_path = child.path();
                if is_virtual_linux_mount(&child_path) {
                    child.read_children_path = None;
                    continue;
                }
                if !child.file_type().is_dir() {
                    continue;
                }
                if let Some(name) = child_path.file_name().and_then(|n| n.to_str()) {
                    if name == ".git" || name == ".cache" || name == ".local" || name == ".rustup" {
                        child.read_children_path = None;
                        continue;
                    }
                }
                if let Some((kind, manifest)) = detect_bloat_kind(&child_path) {
                    if let Ok(mut guard) = detected_ref.lock() {
                        guard.push((child_path, kind, manifest));
                    }
                    // Do not descend into already detected bloat directory
                    child.read_children_path = None;
                }
            }
        })
    {}

    let candidates = detected
        .lock()
        .map(|guard| guard.clone())
        .unwrap_or_default();

    let mut items: Vec<DevBloatItem> = candidates
        .into_par_iter()
        .filter_map(|(path, kind, manifest)| {
            let (bytes, file_count) = dir_size_and_files(&path);
            if bytes == 0 {
                return None;
            }
            let parent = path.parent().unwrap_or(&path);
            let folder_name = path
                .file_name()
                .map(|n| n.to_string_lossy().to_string())
                .unwrap_or_default();
            let project_name = parent
                .file_name()
                .map(|n| n.to_string_lossy().to_string())
                .unwrap_or_else(|| parent.display().to_string());
            let days_since_touch = project_last_touch(parent, manifest);

            Some(DevBloatItem {
                path: path.display().to_string(),
                folder_name,
                project_name,
                project_path: parent.display().to_string(),
                kind: kind.to_string(),
                bytes,
                file_count,
                days_since_touch,
            })
        })
        .collect();

    items.sort_by(|a, b| b.bytes.cmp(&a.bytes));
    let total_reclaimable_bytes: u64 = items.iter().map(|i| i.bytes).sum();

    Ok(DevBloatReport {
        root_path: root.display().to_string(),
        total_reclaimable_bytes,
        scan_duration_ms: started.elapsed().as_millis() as u64,
        items,
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::tempdir;

    #[test]
    fn detects_rust_and_node_bloat_without_false_positives() {
        let dir = tempdir().expect("tempdir");
        let root = dir.path();

        // Valid Rust project target
        let rust_proj = root.join("my-crate");
        fs::create_dir_all(rust_proj.join("target/debug")).expect("mkdir rust");
        fs::write(rust_proj.join("Cargo.toml"), b"[package]\nname='x'").expect("cargo");
        fs::write(rust_proj.join("target/debug/bin"), vec![1u8; 4096]).expect("bin");

        // Valid Node project node_modules
        let node_proj = root.join("web-app");
        fs::create_dir_all(node_proj.join("node_modules/pkg")).expect("mkdir node");
        fs::write(node_proj.join("package.json"), b"{}").expect("pkg");
        fs::write(node_proj.join("node_modules/pkg/index.js"), vec![2u8; 2048]).expect("js");

        // Unrelated folder named "target" WITHOUT Cargo.toml -> MUST NOT be flagged
        let unrelated = root.join("photos/target");
        fs::create_dir_all(&unrelated).expect("mkdir photos");
        fs::write(unrelated.join("img.jpg"), vec![3u8; 1024]).expect("img");

        let report = scan_dev_bloat(&root.display().to_string()).expect("scan");
        assert_eq!(report.items.len(), 2);
        assert_eq!(report.total_reclaimable_bytes, 6144);
        assert_eq!(report.items[0].kind, "Rust target");
        assert_eq!(report.items[1].kind, "Node modules");
    }
}
