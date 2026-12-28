use crate::core::error::FerrumResult;
use crate::pc_cleaner::domain::{CacheTarget, LargeFileItem, LargeFilesReport, SystemCachesReport};
use crate::shared::file_category::classify_path;
use crate::shared::path_utils::{
    days_since, expand_and_resolve, is_virtual_linux_mount, modified_ms,
};
use jwalk::WalkDir;
use rayon::prelude::*;
use std::path::{Path, PathBuf};
use std::time::Instant;

pub fn scan_large_files(
    raw_root: &str,
    min_size_mb: u64,
    max_results: usize,
) -> FerrumResult<LargeFilesReport> {
    let started = Instant::now();
    let root = expand_and_resolve(raw_root)?;
    let threshold_bytes = min_size_mb.max(1).saturating_mul(1024 * 1024);
    let cap = max_results.clamp(10, 300);

    let mut items = Vec::new();

    for entry in WalkDir::new(&root)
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
        let Ok(meta) = entry.metadata() else {
            continue;
        };
        let bytes = meta.len();
        if bytes < threshold_bytes {
            continue;
        }
        let path = entry.path();
        let rel = path.strip_prefix(&root).unwrap_or(&path);
        let category = classify_path(&path, Some(rel));
        let name = path
            .file_name()
            .map(|n| n.to_string_lossy().to_string())
            .unwrap_or_default();
        let days = meta.modified().map(days_since).unwrap_or(0);

        items.push(LargeFileItem {
            name,
            path: path.display().to_string(),
            bytes,
            category,
            modified_ms: modified_ms(&meta),
            days_since_modified: days,
        });
    }

    items.sort_by(|a, b| b.bytes.cmp(&a.bytes));
    items.truncate(cap);
    let total_bytes: u64 = items.iter().map(|i| i.bytes).sum();

    Ok(LargeFilesReport {
        root_path: root.display().to_string(),
        min_size_mb,
        total_bytes,
        scan_duration_ms: started.elapsed().as_millis() as u64,
        items,
    })
}

fn measure_dir(path: &Path) -> (u64, usize) {
    if !path.exists() {
        return (0, 0);
    }
    let mut bytes = 0u64;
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
            bytes = bytes.saturating_add(meta.len());
            count += 1;
        }
    }
    (bytes, count)
}

pub fn get_system_caches() -> SystemCachesReport {
    let home = dirs::home_dir().unwrap_or_else(|| PathBuf::from("/"));

    let specs: Vec<(&str, &str, &str, PathBuf, bool)> = vec![
        (
            "trash",
            "Papelera de Linux",
            "Archivos eliminados esperando borrado definitivo",
            home.join(".local/share/Trash/files"),
            true,
        ),
        (
            "thumbnails",
            "Miniaturas del sistema",
            "Previsualizaciones cacheadas por el escritorio Linux",
            home.join(".cache/thumbnails"),
            true,
        ),
        (
            "cargo-cache",
            "Caché de Cargo (Rust)",
            "Crates descargados en ~/.cargo/registry/cache",
            home.join(".cargo/registry/cache"),
            true,
        ),
        (
            "npm-cache",
            "Caché de npm",
            "Paquetes cacheados en ~/.npm/_cacache",
            home.join(".npm/_cacache"),
            true,
        ),
        (
            "bun-cache",
            "Caché de Bun",
            "Paquetes cacheados en ~/.bun/install/cache",
            home.join(".bun/install/cache"),
            true,
        ),
        (
            "pnpm-store",
            "Store global de pnpm",
            "Paquetes cacheados en ~/.local/share/pnpm/store",
            home.join(".local/share/pnpm/store"),
            true,
        ),
        (
            "user-cache",
            "Caché general (~/.cache)",
            "Cachés de navegadores, compiladores y apps",
            home.join(".cache"),
            false,
        ),
        (
            "downloads",
            "Carpeta de Descargas",
            "Revisa instaladores, ISOs y comprimidos olvidados",
            dirs::download_dir().unwrap_or_else(|| home.join("Downloads")),
            false,
        ),
    ];

    let mut targets: Vec<CacheTarget> = specs
        .into_par_iter()
        .filter(|(_, _, _, path, _)| path.exists())
        .map(|(id, label, desc, path, safe)| {
            let (bytes, file_count) = measure_dir(&path);
            CacheTarget {
                id: id.to_string(),
                label: label.to_string(),
                description: desc.to_string(),
                path: path.display().to_string(),
                bytes,
                file_count,
                safe_to_clean: safe,
            }
        })
        .collect();

    targets.sort_by(|a, b| b.bytes.cmp(&a.bytes));
    let total_bytes: u64 = targets
        .iter()
        .filter(|t| t.id != "thumbnails") // Avoid double-counting thumbnails inside ~/.cache
        .map(|t| t.bytes)
        .sum();

    SystemCachesReport {
        total_bytes,
        targets,
    }
}
