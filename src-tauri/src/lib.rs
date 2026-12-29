pub mod core;
pub mod desktop_integration;
pub mod filesystem;
pub mod folder_analyzer;
pub mod pc_cleaner;
pub mod shared;

use crate::core::state::AppState;
use crate::desktop_integration::cli::CliMode;
use crate::desktop_integration::domain::{PickerRequest, PickerResult, StartupContext};
use std::fs;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};
use tauri::{LogicalSize, Manager, WindowEvent};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let mode = desktop_integration::cli::parse_cli();
    run_with_cli(mode);
}

pub fn run_with_cli(cli_mode: CliMode) {
    let (startup_context, picker_response_path) = match cli_mode {
        CliMode::Picker {
            request_file,
            response_file,
        } => {
            let picker_req = fs::read_to_string(&request_file)
                .ok()
                .and_then(|json| serde_json::from_str::<PickerRequest>(&json).ok());
            let startup_path = picker_req
                .as_ref()
                .and_then(|req| req.current_folder.clone());
            (
                StartupContext {
                    mode: "picker".to_string(),
                    startup_path,
                    select_path: None,
                    open_properties: false,
                    picker_request: picker_req,
                },
                Some(response_file),
            )
        }
        CliMode::Explorer {
            startup_path,
            select_path,
            open_properties,
            ..
        } => (
            StartupContext {
                mode: "explorer".to_string(),
                startup_path,
                select_path,
                open_properties,
                picker_request: None,
            },
            None,
        ),
        CliMode::PortalDaemon => (StartupContext::default(), None),
    };

    let is_picker = startup_context.mode == "picker";
    let picker_title = startup_context
        .picker_request
        .as_ref()
        .map(|req| format!("{} - Ferrum Files", req.title))
        .unwrap_or_else(|| "Ferrum Files".to_string());
    let close_response_path = picker_response_path.clone();
    let global_menu_shutdown: Arc<Mutex<Option<Arc<AtomicBool>>>> = Arc::new(Mutex::new(None));
    let global_menu_shutdown_setup = Arc::clone(&global_menu_shutdown);
    let global_menu_shutdown_event = Arc::clone(&global_menu_shutdown);

    tauri::Builder::default()
        .manage(AppState::new(startup_context, picker_response_path))
        .register_asynchronous_uri_scheme_protocol("ferrum-media", |_ctx, request, responder| {
            tauri::async_runtime::spawn_blocking(move || {
                responder.respond(filesystem::preview::handle_media_protocol(request));
            });
        })
        .setup(move |app| {
            if is_picker {
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.set_title(&picker_title);
                    let _ = window.set_size(LogicalSize::new(980.0, 640.0));
                    let _ = window.center();
                }
            } else {
                desktop_integration::dbus_filemanager::spawn_filemanager_dbus_service(
                    app.handle().clone(),
                );
                if let Some(window) = app.get_webview_window("main") {
                    if let Some(xid) =
                        desktop_integration::global_menu::extract_x11_window_id(&window)
                    {
                        let flag = desktop_integration::global_menu::spawn_global_menu_service(
                            app.handle().clone(),
                            xid,
                        );
                        if let Ok(mut slot) = global_menu_shutdown_setup.lock() {
                            *slot = Some(flag);
                        }
                    }
                }
            }
            Ok(())
        })
        .on_window_event(move |window, event| {
            if is_picker {
                if let WindowEvent::CloseRequested { .. } = event {
                    let state = window.state::<AppState>();
                    if !state.is_picker_submitted() {
                        if let Some(ref res_path) = close_response_path {
                            let cancelled = PickerResult {
                                cancelled: true,
                                paths: Vec::new(),
                            };
                            if let Ok(json) = serde_json::to_string(&cancelled) {
                                let tmp = res_path.with_extension("json.tmp");
                                let _ = fs::write(&tmp, json);
                                let _ = fs::rename(&tmp, res_path);
                            }
                            state.mark_picker_submitted();
                        }
                    }
                }
            } else if window.label() == "main" {
                match event {
                    WindowEvent::Destroyed => {
                        if let Ok(mut slot) = global_menu_shutdown_event.lock() {
                            if let Some(flag) = slot.take() {
                                flag.store(true, Ordering::Relaxed);
                            }
                        }
                    }
                    WindowEvent::Focused(true) | WindowEvent::Resized(_) => {
                        // Fallback if the GTK/X11 window was not realized yet during setup().
                        if let Ok(mut slot) = global_menu_shutdown_event.lock() {
                            if slot.is_none() {
                                if let Some(webview_window) =
                                    window.app_handle().get_webview_window("main")
                                {
                                    if let Some(xid) =
                                        desktop_integration::global_menu::extract_x11_window_id(
                                            &webview_window,
                                        )
                                    {
                                        let flag =
                                            desktop_integration::global_menu::spawn_global_menu_service(
                                                window.app_handle().clone(),
                                                xid,
                                            );
                                        *slot = Some(flag);
                                    }
                                }
                            }
                        }
                    }
                    _ => {}
                }
            }
        })
        .invoke_handler(tauri::generate_handler![
            desktop_integration::commands::get_startup_context,
            desktop_integration::commands::submit_picker_result,
            desktop_integration::commands::sync_system_clipboard,
            desktop_integration::commands::read_system_clipboard_files,
            filesystem::commands::get_startup_path,
            filesystem::commands::get_places_and_drives,
            filesystem::commands::mount_drive,
            filesystem::commands::unmount_drive,
            filesystem::commands::resolve_path_target,
            filesystem::commands::list_directory,
            filesystem::commands::create_folder,
            filesystem::commands::create_file,
            filesystem::commands::rename_item,
            filesystem::commands::copy_items,
            filesystem::commands::move_items,
            filesystem::commands::trash_items,
            filesystem::commands::delete_items_permanently,
            filesystem::commands::undo_last_action,
            filesystem::commands::open_item,
            filesystem::commands::open_in_terminal,
            filesystem::commands::get_file_preview,
            filesystem::commands::search_directory,
            filesystem::commands::list_available_open_apps,
            filesystem::commands::open_with_app,
            filesystem::commands::duplicate_items,
            filesystem::commands::create_templated_file,
            filesystem::commands::compress_items,
            filesystem::commands::extract_archive,
            filesystem::commands::set_file_executable,
            folder_analyzer::commands::analyze_folder,
            folder_analyzer::commands::list_folder_category_files,
            folder_analyzer::commands::compute_directory_sizes,
            pc_cleaner::commands::scan_dev_bloat,
            pc_cleaner::commands::scan_duplicates,
            pc_cleaner::commands::scan_large_files,
            pc_cleaner::commands::get_system_caches,
        ])
        .run(tauri::generate_context!())
        .expect("error al iniciar Ferrum Files");
}
