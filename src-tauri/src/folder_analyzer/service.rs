use crate::core::error::FerrumResult;
use crate::folder_analyzer::domain::{
    CategoryBreakdown, ChildWeight, ExtensionStat, FolderAnalysis, HeavyFile,
};
use crate::shared::file_category::{classify_path, FileCategory};
use crate::shared::path_utils::{
    expand_and_resolve, is_hidden_name, is_virtual_linux_mount, modified_ms,
};
use jwalk::WalkDir;
use rayon::prelude::*;
use std::collections::HashMap;
use std::fs;
use std::path::{Path, PathBuf};
use std::time::Instant;

fn round_one_decimal(value: f64) -> f64 {
    (value * 10.0).round() / 10.0
}

fn dir_recursive_weight(path: &Path) -> (u64, usize) {
    let mut bytes = 0u64;
    let mut files = 0usize;

    for entry in WalkDir::new(path)
        .skip_hidden(false)
        .follow_links(false)
        .process_read_dir(|_depth, _path, _state, children| {
            children.retain(|child_res| {
                child_res
                    .as_ref()
                    .map(|child| !is_virtual_linux_mount(&child.path()))
                    .unwrap_or(false)
            });
        })
    {
        let Ok(entry) = entry else {
            continue;
        };
        if entry.file_type().is_dir() || entry.file_type().is_symlink() {
            continue;
        }
        if let Ok(meta) = entry.metadata() {
            bytes = bytes.saturating_add(meta.len());
            files += 1;
        }
    }

    (bytes, files)
}

pub fn analyze_folder(raw_path: &str) -> FerrumResult<FolderAnalysis> {
    let started = Instant::now();
    let root = expand_and_resolve(raw_path)?;
    let root_meta = fs::metadata(&root)?;
    let root_name = root
        .file_name()
        .map(|n| n.to_string_lossy().to_string())
        .unwrap_or_else(|| root.display().to_string());

    if !root_meta.is_dir() {
        let category = classify_path(&root, None);
        let size = root_meta.len();
        let ext = root
            .extension()
            .and_then(|e| e.to_str())
            .map(|e| format!(".{}", e.to_ascii_lowercase()))
            .unwrap_or_else(|| "(sin ext)".to_string());
        let mod_ms = modified_ms(&root_meta);

        let breakdown = CategoryBreakdown {
            category,
            label: category.label().to_string(),
            bytes: size,
            file_count: 1,
            percentage: 100.0,
            top_extensions: vec![ExtensionStat {
                extension: ext,
                bytes: size,
                file_count: 1,
            }],
        };

        return Ok(FolderAnalysis {
            path: root.display().to_string(),
            name: root_name.clone(),
            is_dir: false,
            total_bytes: size,
            total_files: 1,
            total_dirs: 0,
            permission_errors: 0,
            modified_ms: mod_ms,
            scan_duration_ms: started.elapsed().as_millis() as u64,
            categories: vec![breakdown],
            heaviest_files: vec![HeavyFile {
                name: root_name.clone(),
                path: root.display().to_string(),
                relative_path: root_name,
                bytes: size,
                category,
                modified_ms: mod_ms,
            }],
            direct_children: Vec::new(),
        });
    }

    let mut total_bytes = 0u64;
    let mut total_files = 0usize;
    let mut total_dirs = 0usize;
    let mut permission_errors = 0usize;

    let mut cat_bytes: HashMap<FileCategory, u64> = HashMap::new();
    let mut cat_counts: HashMap<FileCategory, usize> = HashMap::new();
    let mut cat_exts: HashMap<FileCategory, HashMap<String, (u64, usize)>> = HashMap::new();
    let mut child_totals: HashMap<PathBuf, (u64, usize, bool)> = HashMap::new();
    let mut heaviest_files: Vec<HeavyFile> = Vec::with_capacity(64);

    // Seed immediate children so even empty subfolders appear accurately
    if let Ok(read_dir) = fs::read_dir(&root) {
        for item in read_dir.flatten() {
            let p = item.path();
            let is_dir = item.file_type().map(|t| t.is_dir()).unwrap_or(false);
            child_totals.insert(p, (0, 0, is_dir));
        }
    }

    for entry_res in WalkDir::new(&root)
        .skip_hidden(false)
        .follow_links(false)
        .process_read_dir(|_depth, _path, _state, children| {
            children.retain(|child_res| {
                child_res
                    .as_ref()
                    .map(|child| !is_virtual_linux_mount(&child.path()))
                    .unwrap_or(true)
            });
        })
    {
        let entry = match entry_res {
            Ok(e) => e,
            Err(_) => {
                permission_errors += 1;
                continue;
            }
        };

        if entry.depth == 0 {
            continue;
        }

        let ft = entry.file_type();
        if ft.is_dir() {
            total_dirs += 1;
            continue;
        }
        if ft.is_symlink() {
            continue;
        }

        let meta = match entry.metadata() {
            Ok(m) => m,
            Err(_) => {
                permission_errors += 1;
                continue;
            }
        };

        let size = meta.len();
        let path = entry.path();
        let rel = path.strip_prefix(&root).unwrap_or(&path);
        let category = classify_path(&path, Some(rel));

        total_bytes = total_bytes.saturating_add(size);
        total_files += 1;

        *cat_bytes.entry(category).or_insert(0) += size;
        *cat_counts.entry(category).or_insert(0) += 1;

        let ext_label = path
            .extension()
            .and_then(|e| e.to_str())
            .map(|e| format!(".{}", e.to_ascii_lowercase()))
            .unwrap_or_else(|| "(sin ext)".to_string());
        let ext_entry = cat_exts
            .entry(category)
            .or_default()
            .entry(ext_label)
            .or_insert((0, 0));
        ext_entry.0 = ext_entry.0.saturating_add(size);
        ext_entry.1 += 1;

        // Attribute to direct child of root
        if let Some(first_comp) = rel.components().next() {
            let direct_path = root.join(first_comp.as_os_str());
            let entry_ref =
                child_totals
                    .entry(direct_path)
                    .or_insert((0, 0, rel.components().count() > 1));
            entry_ref.0 = entry_ref.0.saturating_add(size);
            entry_ref.1 += 1;
        }

        // Maintain top 20 heaviest files with minimal allocations
        let should_insert = heaviest_files.len() < 20
            || heaviest_files
                .last()
                .map(|smallest| size > smallest.bytes)
                .unwrap_or(true);
        if should_insert && size > 0 {
            let file_name = path
                .file_name()
                .map(|n| n.to_string_lossy().to_string())
                .unwrap_or_default();
            heaviest_files.push(HeavyFile {
                name: file_name,
                path: path.display().to_string(),
                relative_path: rel.display().to_string(),
                bytes: size,
                category,
                modified_ms: modified_ms(&meta),
            });
            heaviest_files.sort_by(|a, b| b.bytes.cmp(&a.bytes));
            if heaviest_files.len() > 20 {
                heaviest_files.truncate(20);
            }
        }
    }

    let mut categories: Vec<CategoryBreakdown> = FileCategory::ALL
        .iter()
        .filter_map(|&category| {
            let bytes = *cat_bytes.get(&category).unwrap_or(&0);
            let file_count = *cat_counts.get(&category).unwrap_or(&0);
            if file_count == 0 {
                return None;
            }
            let percentage = if total_bytes > 0 {
                round_one_decimal((bytes as f64 / total_bytes as f64) * 100.0)
            } else {
                0.0
            };

            let mut top_extensions: Vec<ExtensionStat> = cat_exts
                .remove(&category)
                .unwrap_or_default()
                .into_iter()
                .map(|(extension, (ext_bytes, ext_count))| ExtensionStat {
                    extension,
                    bytes: ext_bytes,
                    file_count: ext_count,
                })
                .collect();
            top_extensions.sort_by(|a, b| b.bytes.cmp(&a.bytes));
            top_extensions.truncate(5);

            Some(CategoryBreakdown {
                category,
                label: category.label().to_string(),
                bytes,
                file_count,
                percentage,
                top_extensions,
            })
        })
        .collect();
    categories.sort_by(|a, b| b.bytes.cmp(&a.bytes));

    let mut direct_children: Vec<ChildWeight> = child_totals
        .into_iter()
        .map(|(child_path, (bytes, file_count, is_dir))| {
            let name = child_path
                .file_name()
                .map(|n| n.to_string_lossy().to_string())
                .unwrap_or_default();
            let percentage = if total_bytes > 0 {
                round_one_decimal((bytes as f64 / total_bytes as f64) * 100.0)
            } else {
                0.0
            };
            ChildWeight {
                name,
                path: child_path.display().to_string(),
                is_dir,
                bytes,
                file_count,
                percentage,
            }
        })
        .collect();
    direct_children.sort_by(|a, b| b.bytes.cmp(&a.bytes));
    direct_children.truncate(40);

    Ok(FolderAnalysis {
        path: root.display().to_string(),
        name: root_name,
        is_dir: true,
        total_bytes,
        total_files,
        total_dirs,
        permission_errors,
        modified_ms: modified_ms(&root_meta),
        scan_duration_ms: started.elapsed().as_millis() as u64,
        categories,
        heaviest_files,
        direct_children,
    })
}

pub fn list_folder_category_files(
    raw_path: &str,
    target_category: FileCategory,
    limit: usize,
) -> FerrumResult<Vec<HeavyFile>> {
    let root = expand_and_resolve(raw_path)?;
    let cap = limit.clamp(1, 300);
    let mut files = Vec::new();

    for entry_res in WalkDir::new(&root)
        .skip_hidden(false)
        .follow_links(false)
        .process_read_dir(|_depth, _path, _state, children| {
            children.retain(|child_res| {
                child_res
                    .as_ref()
                    .map(|child| !is_virtual_linux_mount(&child.path()))
                    .unwrap_or(false)
            });
        })
    {
        let Ok(entry) = entry_res else {
            continue;
        };
        if entry.depth == 0 || entry.file_type().is_dir() || entry.file_type().is_symlink() {
            continue;
        }
        let path = entry.path();
        let rel = path.strip_prefix(&root).unwrap_or(&path);
        if classify_path(&path, Some(rel)) != target_category {
            continue;
        }
        let Ok(meta) = entry.metadata() else {
            continue;
        };
        let name = path
            .file_name()
            .map(|n| n.to_string_lossy().to_string())
            .unwrap_or_default();
        files.push(HeavyFile {
            name,
            path: path.display().to_string(),
            relative_path: rel.display().to_string(),
            bytes: meta.len(),
            category: target_category,
            modified_ms: modified_ms(&meta),
        });
    }

    files.sort_by(|a, b| b.bytes.cmp(&a.bytes));
    files.truncate(cap);
    Ok(files)
}

pub fn compute_directory_sizes(
    raw_path: &str,
    show_hidden: bool,
) -> FerrumResult<Vec<ChildWeight>> {
    let root = expand_and_resolve(raw_path)?;
    let read_dir = fs::read_dir(&root)?;

    let children: Vec<(PathBuf, String, bool)> = read_dir
        .flatten()
        .filter_map(|entry| {
            let name = entry.file_name().to_string_lossy().to_string();
            if !show_hidden && is_hidden_name(&name) {
                return None;
            }
            let path = entry.path();
            if is_virtual_linux_mount(&path) {
                return None;
            }
            let is_dir = entry.file_type().map(|t| t.is_dir()).unwrap_or(false);
            Some((path, name, is_dir))
        })
        .collect();

    let raw_weights: Vec<(PathBuf, String, bool, u64, usize)> = children
        .into_par_iter()
        .map(|(path, name, is_dir)| {
            let (bytes, files) = if is_dir {
                dir_recursive_weight(&path)
            } else {
                let len = fs::symlink_metadata(&path).map(|m| m.len()).unwrap_or(0);
                (len, 1)
            };
            (path, name, is_dir, bytes, files)
        })
        .collect();

    let total: u64 = raw_weights.iter().map(|w| w.3).sum();
    let mut weights: Vec<ChildWeight> = raw_weights
        .into_iter()
        .map(|(path, name, is_dir, bytes, file_count)| {
            let percentage = if total > 0 {
                round_one_decimal((bytes as f64 / total as f64) * 100.0)
            } else {
                0.0
            };
            ChildWeight {
                name,
                path: path.display().to_string(),
                is_dir,
                bytes,
                file_count,
                percentage,
            }
        })
        .collect();

    weights.sort_by(|a, b| b.bytes.cmp(&a.bytes));
    Ok(weights)
}

#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::tempdir;

    #[test]
    fn analyzes_folder_weight_distribution_by_file_type() {
        let dir = tempdir().expect("tempdir");
        let root = dir.path();

        fs::write(root.join("movie.mp4"), vec![0u8; 600]).expect("write video");
        fs::write(root.join("photo.png"), vec![0u8; 200]).expect("write image");
        let nm = root.join("node_modules/pkg");
        fs::create_dir_all(&nm).expect("mkdir nm");
        fs::write(nm.join("bundle.js"), vec![0u8; 200]).expect("write dev build");

        let report = analyze_folder(&root.display().to_string()).expect("analyze");
        assert_eq!(report.total_bytes, 1000);
        assert_eq!(report.total_files, 3);
        assert_eq!(report.categories.len(), 3);
        assert_eq!(report.categories[0].category, FileCategory::Video);
        assert_eq!(report.categories[0].percentage, 60.0);

        let dev_cat = report
            .categories
            .iter()
            .find(|c| c.category == FileCategory::DevBuild)
            .expect("dev build category");
        assert_eq!(dev_cat.bytes, 200);
        assert_eq!(dev_cat.percentage, 20.0);

        let videos =
            list_folder_category_files(&root.display().to_string(), FileCategory::Video, 10)
                .expect("category files");
        assert_eq!(videos.len(), 1);
        assert_eq!(videos[0].name, "movie.mp4");
    }
}
