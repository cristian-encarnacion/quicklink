pub mod application;
pub mod domains;
pub mod infrastructure;
pub mod presentation;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(infrastructure::bootstrap::build_linux_application())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            presentation::tauri_commands::get_store_status,
            presentation::tauri_commands::list_apps,
            presentation::tauri_commands::list_categories,
            presentation::tauri_commands::add_category,
            presentation::tauri_commands::rename_category,
            presentation::tauri_commands::delete_category,
            presentation::tauri_commands::open_app,
            presentation::tauri_commands::import_app,
            presentation::tauri_commands::update_app,
            presentation::tauri_commands::update_app_categories,
            presentation::tauri_commands::update_app_version,
            presentation::tauri_commands::delete_app
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
