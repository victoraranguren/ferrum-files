pub mod core;
pub mod filesystem;
pub mod folder_analyzer;
pub mod pc_cleaner;
pub mod shared;

use crate::core::state::AppState;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(AppState::default())
        .invoke_handler(tauri::generate_handler![
            filesystem::commands::get_startup_path,
            filesystem::commands::get_places_and_drives,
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
            filesystem::commands::search_directory,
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
