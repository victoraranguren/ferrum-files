use crate::core::error::FerrumResult;
use crate::core::state::AppState;
use crate::filesystem::domain::{
    BatchOpResult, DirectoryListing, FileEntry, PlacesSummary, ResolvedPathTarget, UndoResult,
};
use crate::filesystem::preview::FilePreview;
use crate::filesystem::service;
use tauri::State;

#[tauri::command]
pub async fn get_startup_path(state: State<'_, AppState>) -> FerrumResult<Option<String>> {
    Ok(state
        .startup_context()
        .startup_path
        .or_else(service::get_startup_path))
}

#[tauri::command]
pub async fn get_places_and_drives() -> FerrumResult<PlacesSummary> {
    tokio::task::spawn_blocking(service::get_places_and_drives)
        .await
        .map_err(|e| crate::core::error::FerrumError::InvalidOperation(e.to_string()))
}

#[tauri::command]
pub async fn mount_drive(target: String) -> FerrumResult<String> {
    tokio::task::spawn_blocking(move || crate::filesystem::drives::mount_drive(&target))
        .await
        .map_err(|e| crate::core::error::FerrumError::InvalidOperation(e.to_string()))?
}

#[tauri::command]
pub async fn unmount_drive(target: String) -> FerrumResult<()> {
    tokio::task::spawn_blocking(move || crate::filesystem::drives::unmount_drive(&target))
        .await
        .map_err(|e| crate::core::error::FerrumError::InvalidOperation(e.to_string()))?
}

#[tauri::command]
pub async fn resolve_path_target(
    path: String,
    base_dir: Option<String>,
) -> FerrumResult<ResolvedPathTarget> {
    tokio::task::spawn_blocking(move || service::resolve_path_target(&path, base_dir.as_deref()))
        .await
        .map_err(|e| crate::core::error::FerrumError::InvalidOperation(e.to_string()))
}

#[tauri::command]
pub async fn list_directory(path: String, show_hidden: bool) -> FerrumResult<DirectoryListing> {
    tokio::task::spawn_blocking(move || service::list_directory(&path, show_hidden))
        .await
        .map_err(|e| crate::core::error::FerrumError::InvalidOperation(e.to_string()))?
}

#[tauri::command]
pub async fn create_folder(parent: String, name: String) -> FerrumResult<FileEntry> {
    tokio::task::spawn_blocking(move || service::create_folder(&parent, &name))
        .await
        .map_err(|e| crate::core::error::FerrumError::InvalidOperation(e.to_string()))?
}

#[tauri::command]
pub async fn create_file(parent: String, name: String) -> FerrumResult<FileEntry> {
    tokio::task::spawn_blocking(move || service::create_file(&parent, &name))
        .await
        .map_err(|e| crate::core::error::FerrumError::InvalidOperation(e.to_string()))?
}

#[tauri::command]
pub async fn rename_item(
    path: String,
    new_name: String,
    state: State<'_, AppState>,
) -> FerrumResult<FileEntry> {
    service::rename_item(&path, &new_name, &state)
}

#[tauri::command]
pub async fn copy_items(
    sources: Vec<String>,
    destination_dir: String,
) -> FerrumResult<BatchOpResult> {
    tokio::task::spawn_blocking(move || service::copy_items(&sources, &destination_dir))
        .await
        .map_err(|e| crate::core::error::FerrumError::InvalidOperation(e.to_string()))?
}

#[tauri::command]
pub async fn move_items(
    sources: Vec<String>,
    destination_dir: String,
    state: State<'_, AppState>,
) -> FerrumResult<BatchOpResult> {
    service::move_items(&sources, &destination_dir, &state)
}

#[tauri::command]
pub async fn trash_items(paths: Vec<String>) -> FerrumResult<BatchOpResult> {
    tokio::task::spawn_blocking(move || service::trash_items(&paths))
        .await
        .map_err(|e| crate::core::error::FerrumError::InvalidOperation(e.to_string()))?
}

#[tauri::command]
pub async fn delete_items_permanently(paths: Vec<String>) -> FerrumResult<BatchOpResult> {
    tokio::task::spawn_blocking(move || service::delete_items_permanently(&paths))
        .await
        .map_err(|e| crate::core::error::FerrumError::InvalidOperation(e.to_string()))?
}

#[tauri::command]
pub async fn undo_last_action(state: State<'_, AppState>) -> FerrumResult<UndoResult> {
    service::undo_last_action(&state)
}

#[tauri::command]
pub async fn open_item(path: String) -> FerrumResult<()> {
    service::open_item(&path)
}

#[tauri::command]
pub async fn open_in_terminal(path: String) -> FerrumResult<()> {
    service::open_in_terminal(&path)
}

#[tauri::command]
pub async fn get_file_preview(path: String, show_hidden: bool) -> FerrumResult<FilePreview> {
    tokio::task::spawn_blocking(move || {
        crate::filesystem::preview::get_file_preview(&path, show_hidden)
    })
    .await
    .map_err(|e| crate::core::error::FerrumError::InvalidOperation(e.to_string()))?
}

#[tauri::command]
pub async fn search_directory(
    root: String,
    query: String,
    show_hidden: bool,
    max_results: Option<usize>,
) -> FerrumResult<Vec<FileEntry>> {
    let cap = max_results.unwrap_or(200);
    tokio::task::spawn_blocking(move || service::search_directory(&root, &query, show_hidden, cap))
        .await
        .map_err(|e| crate::core::error::FerrumError::InvalidOperation(e.to_string()))?
}

#[tauri::command]
pub async fn list_available_open_apps(
) -> FerrumResult<Vec<crate::filesystem::context_actions::InstalledApp>> {
    tokio::task::spawn_blocking(crate::filesystem::context_actions::list_available_open_apps)
        .await
        .map_err(|e| crate::core::error::FerrumError::InvalidOperation(e.to_string()))
}

#[tauri::command]
pub async fn open_with_app(path: String, app_id: String) -> FerrumResult<()> {
    tokio::task::spawn_blocking(move || {
        crate::filesystem::context_actions::open_with_app(&path, &app_id)
    })
    .await
    .map_err(|e| crate::core::error::FerrumError::InvalidOperation(e.to_string()))?
}

#[tauri::command]
pub async fn duplicate_items(paths: Vec<String>) -> FerrumResult<BatchOpResult> {
    tokio::task::spawn_blocking(move || crate::filesystem::context_actions::duplicate_items(&paths))
        .await
        .map_err(|e| crate::core::error::FerrumError::InvalidOperation(e.to_string()))?
}

#[tauri::command]
pub async fn create_templated_file(
    parent: String,
    name: String,
    template: String,
) -> FerrumResult<FileEntry> {
    tokio::task::spawn_blocking(move || {
        crate::filesystem::context_actions::create_templated_file(&parent, &name, &template)
    })
    .await
    .map_err(|e| crate::core::error::FerrumError::InvalidOperation(e.to_string()))?
}

#[tauri::command]
pub async fn compress_items(paths: Vec<String>, format: String) -> FerrumResult<FileEntry> {
    tokio::task::spawn_blocking(move || {
        crate::filesystem::context_actions::compress_items(&paths, &format)
    })
    .await
    .map_err(|e| crate::core::error::FerrumError::InvalidOperation(e.to_string()))?
}

#[tauri::command]
pub async fn extract_archive(path: String, into_subfolder: bool) -> FerrumResult<String> {
    tokio::task::spawn_blocking(move || {
        crate::filesystem::context_actions::extract_archive(&path, into_subfolder)
    })
    .await
    .map_err(|e| crate::core::error::FerrumError::InvalidOperation(e.to_string()))?
}

#[tauri::command]
pub async fn set_file_executable(path: String, executable: bool) -> FerrumResult<FileEntry> {
    tokio::task::spawn_blocking(move || {
        crate::filesystem::context_actions::set_file_executable(&path, executable)
    })
    .await
    .map_err(|e| crate::core::error::FerrumError::InvalidOperation(e.to_string()))?
}
