pub mod commands;
pub mod platform;
pub mod services;
pub mod store;

use store::StoreLoad;

#[derive(serde::Serialize, Clone)]
pub struct StoreStatus {
    pub warning: Option<String>,
}

#[derive(serde::Serialize, Clone)]
pub struct UpdateStatus {
    pub available: bool,
    pub version: Option<String>,
    pub download_url: Option<String>,
}

#[tauri::command]
fn get_store_status() -> StoreStatus {
    let config_dir = dirs::config_dir()
        .unwrap_or_else(|| std::path::PathBuf::from("."))
        .join("quicklink");
    let StoreLoad { warning, .. } = store::load(&config_dir);
    StoreStatus { warning }
}

#[tauri::command]
async fn check_for_update(app: tauri::AppHandle) -> Result<UpdateStatus, String> {
    use tauri_plugin_updater::UpdaterExt;

    let updater = app.updater().map_err(|e| format!("Error al inicializar el buscador de actualizaciones: {e}"))?;
    let update = updater
        .check()
        .await
        .map_err(|e| format!("Error al buscar actualizaciones: {e}"))?;

    match update {
        Some(release) => Ok(UpdateStatus {
            available: true,
            version: Some(release.version.to_string()),
            download_url: Some(release.download_url.to_string()),
        }),
        None => Ok(UpdateStatus {
            available: false,
            version: None,
            download_url: None,
        }),
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .invoke_handler(tauri::generate_handler![
            crate::get_store_status,
            crate::check_for_update,
            commands::apps::list_apps,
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
