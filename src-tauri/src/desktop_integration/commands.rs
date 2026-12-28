use crate::core::error::{FerrumError, FerrumResult};
use crate::core::state::AppState;
use crate::desktop_integration::clipboard;
use crate::desktop_integration::domain::{PickerResult, StartupContext, SystemClipboardFiles};
use std::fs;
use tauri::{AppHandle, State};

#[tauri::command]
pub async fn get_startup_context(state: State<'_, AppState>) -> FerrumResult<StartupContext> {
    Ok(state.startup_context())
}

#[tauri::command]
pub async fn submit_picker_result(
    paths: Vec<String>,
    cancelled: bool,
    state: State<'_, AppState>,
    app: AppHandle,
) -> FerrumResult<()> {
    let response_path = state.picker_response_path().ok_or_else(|| {
        FerrumError::InvalidOperation("Ferrum Files no se inició en modo selector".to_string())
    })?;

    let payload = PickerResult { cancelled, paths };
    let serialized = serde_json::to_string(&payload)
        .map_err(|e| FerrumError::InvalidOperation(e.to_string()))?;

    let tmp_path = response_path.with_extension("json.tmp");
    fs::write(&tmp_path, serialized)?;
    fs::rename(&tmp_path, &response_path)?;
    state.mark_picker_submitted();

    app.exit(0);
    Ok(())
}

#[tauri::command]
pub async fn sync_system_clipboard(paths: Vec<String>, operation: String) -> FerrumResult<()> {
    tokio::task::spawn_blocking(move || clipboard::sync_system_clipboard(&paths, &operation))
        .await
        .map_err(|e| FerrumError::InvalidOperation(e.to_string()))?
}

#[tauri::command]
pub async fn read_system_clipboard_files() -> FerrumResult<Option<SystemClipboardFiles>> {
    tokio::task::spawn_blocking(clipboard::read_system_clipboard_files)
        .await
        .map_err(|e| FerrumError::InvalidOperation(e.to_string()))?
}
