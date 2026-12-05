pub mod commands;
pub mod platform;
pub mod services;
pub mod store;

use store::StoreLoad;

#[derive(serde::Serialize, Clone)]
pub struct StoreStatus {
    pub warning: Option<String>,
}

#[tauri::command]
fn get_store_status() -> StoreStatus {
    let config_dir = dirs::config_dir()
        .unwrap_or_else(|| std::path::PathBuf::from("."))
        .join("quicklink");
    let StoreLoad { warning, .. } = store::load(&config_dir);
    StoreStatus { warning }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            crate::get_store_status,
            commands::apps::list_apps,
            commands::apps::list_categories,
            commands::apps::add_category,
            commands::apps::open_app,
            commands::apps::import_app,
            commands::apps::update_app,
            commands::apps::update_app_categories,
            commands::apps::update_app_version,
            commands::apps::delete_app
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
