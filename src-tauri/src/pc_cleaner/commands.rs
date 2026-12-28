use crate::core::error::FerrumResult;
use crate::pc_cleaner::dev_bloat;
use crate::pc_cleaner::domain::{
    DevBloatReport, DuplicateScanReport, LargeFilesReport, SystemCachesReport,
};
use crate::pc_cleaner::duplicates;
use crate::pc_cleaner::large_files;

#[tauri::command]
pub async fn scan_dev_bloat(root_path: String) -> FerrumResult<DevBloatReport> {
    tokio::task::spawn_blocking(move || dev_bloat::scan_dev_bloat(&root_path))
        .await
        .map_err(|e| crate::core::error::FerrumError::InvalidOperation(e.to_string()))?
}

#[tauri::command]
pub async fn scan_duplicates(
    root_path: String,
    min_size_bytes: Option<u64>,
) -> FerrumResult<DuplicateScanReport> {
    let threshold = min_size_bytes.unwrap_or(1024 * 1024);
    tokio::task::spawn_blocking(move || duplicates::scan_duplicates(&root_path, threshold))
        .await
        .map_err(|e| crate::core::error::FerrumError::InvalidOperation(e.to_string()))?
}

#[tauri::command]
pub async fn scan_large_files(
    root_path: String,
    min_size_mb: Option<u64>,
    max_results: Option<usize>,
) -> FerrumResult<LargeFilesReport> {
    let mb = min_size_mb.unwrap_or(100);
    let cap = max_results.unwrap_or(150);
    tokio::task::spawn_blocking(move || large_files::scan_large_files(&root_path, mb, cap))
        .await
        .map_err(|e| crate::core::error::FerrumError::InvalidOperation(e.to_string()))?
}

#[tauri::command]
pub async fn get_system_caches() -> FerrumResult<SystemCachesReport> {
    tokio::task::spawn_blocking(large_files::get_system_caches)
        .await
        .map_err(|e| crate::core::error::FerrumError::InvalidOperation(e.to_string()))
}
