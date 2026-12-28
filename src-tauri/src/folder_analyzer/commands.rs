use crate::core::error::FerrumResult;
use crate::folder_analyzer::domain::{ChildWeight, FolderAnalysis, HeavyFile};
use crate::folder_analyzer::service;
use crate::shared::file_category::FileCategory;

#[tauri::command]
pub async fn analyze_folder(path: String) -> FerrumResult<FolderAnalysis> {
    tokio::task::spawn_blocking(move || service::analyze_folder(&path))
        .await
        .map_err(|e| crate::core::error::FerrumError::InvalidOperation(e.to_string()))?
}

#[tauri::command]
pub async fn list_folder_category_files(
    path: String,
    category: FileCategory,
    limit: Option<usize>,
) -> FerrumResult<Vec<HeavyFile>> {
    let cap = limit.unwrap_or(150);
    tokio::task::spawn_blocking(move || service::list_folder_category_files(&path, category, cap))
        .await
        .map_err(|e| crate::core::error::FerrumError::InvalidOperation(e.to_string()))?
}

#[tauri::command]
pub async fn compute_directory_sizes(
    path: String,
    show_hidden: bool,
) -> FerrumResult<Vec<ChildWeight>> {
    tokio::task::spawn_blocking(move || service::compute_directory_sizes(&path, show_hidden))
        .await
        .map_err(|e| crate::core::error::FerrumError::InvalidOperation(e.to_string()))?
}
