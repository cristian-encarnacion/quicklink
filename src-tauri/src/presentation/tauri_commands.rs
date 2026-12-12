use crate::application::dto::UpdateAppCommand;
use crate::application::AppUseCases;
use crate::domains::apps::{AppEntry, StoreStatus};
use std::sync::Arc;
use tauri::State;

#[tauri::command]
pub fn get_store_status(app: State<'_, Arc<dyn AppUseCases>>) -> StoreStatus {
    app.get_store_status()
}

#[tauri::command]
pub fn list_apps(app: State<'_, Arc<dyn AppUseCases>>) -> Vec<AppEntry> {
    app.list_apps()
}

#[tauri::command]
pub fn list_categories(app: State<'_, Arc<dyn AppUseCases>>) -> Vec<String> {
    app.list_categories()
}

#[tauri::command]
pub fn add_category(
    app: State<'_, Arc<dyn AppUseCases>>,
    name: String,
) -> Result<Vec<String>, String> {
    app.add_category(name)
}

#[tauri::command]
pub fn rename_category(
    app: State<'_, Arc<dyn AppUseCases>>,
    old_name: String,
    new_name: String,
) -> Result<Vec<String>, String> {
    app.rename_category(old_name, new_name)
}

#[tauri::command]
pub fn delete_category(
    app: State<'_, Arc<dyn AppUseCases>>,
    name: String,
) -> Result<Vec<String>, String> {
    app.delete_category(name)
}

#[tauri::command]
pub fn update_app_categories(
    app: State<'_, Arc<dyn AppUseCases>>,
    id: String,
    categorias: Vec<String>,
) -> Result<AppEntry, String> {
    app.update_app_categories(id, categorias)
}

#[tauri::command]
pub async fn open_app(
    app: State<'_, Arc<dyn AppUseCases>>,
    id: String,
) -> Result<(), String> {
    let app = Arc::clone(app.inner());
    tauri::async_runtime::spawn_blocking(move || app.open_app(id))
        .await
        .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn import_app(
    app: State<'_, Arc<dyn AppUseCases>>,
    source_path: String,
) -> Result<AppEntry, String> {
    let app = Arc::clone(app.inner());
    tauri::async_runtime::spawn_blocking(move || app.import_app(source_path))
        .await
        .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn update_app(
    app: State<'_, Arc<dyn AppUseCases>>,
    id: String,
    name: String,
    icon_action: String,
    icon_source_path: Option<String>,
) -> Result<AppEntry, String> {
    let app = Arc::clone(app.inner());
    tauri::async_runtime::spawn_blocking(move || {
        app.update_app(UpdateAppCommand {
            id,
            name,
            icon_action,
            icon_source_path,
        })
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn update_app_version(
    app: State<'_, Arc<dyn AppUseCases>>,
    id: String,
    source_path: String,
) -> Result<AppEntry, String> {
    let app = Arc::clone(app.inner());
    tauri::async_runtime::spawn_blocking(move || app.update_app_version(id, source_path))
        .await
        .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn delete_app(
    app: State<'_, Arc<dyn AppUseCases>>,
    id: String,
) -> Result<(), String> {
    let app = Arc::clone(app.inner());
    tauri::async_runtime::spawn_blocking(move || app.delete_app(id))
        .await
        .map_err(|e| e.to_string())?
}
