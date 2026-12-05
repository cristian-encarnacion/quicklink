mod categories;
mod delete;
mod import;
mod list;
mod open;
mod paths;
mod update;

use crate::store::schema::AppEntry;

#[tauri::command]
pub fn list_apps() -> Vec<AppEntry> {
    list::list_apps()
}

#[tauri::command]
pub fn list_categories() -> Vec<String> {
    list::list_categories()
}

#[tauri::command]
pub fn add_category(name: String) -> Result<Vec<String>, String> {
    categories::add_category(name)
}

#[tauri::command]
pub fn update_app_categories(id: String, categorias: Vec<String>) -> Result<AppEntry, String> {
    categories::update_app_categories(id, categorias)
}

#[tauri::command(async)]
pub fn open_app(id: String) -> Result<(), String> {
    open::open_app(id)
}

#[tauri::command(async)]
pub fn import_app(source_path: String) -> Result<AppEntry, String> {
    import::import_app(source_path)
}

#[tauri::command(async)]
pub fn update_app(
    id: String,
    name: String,
    icon_action: String,
    icon_source_path: Option<String>,
) -> Result<AppEntry, String> {
    update::update_app(id, name, icon_action, icon_source_path)
}

#[tauri::command(async)]
pub fn update_app_version(id: String, source_path: String) -> Result<AppEntry, String> {
    update::update_app_version(id, source_path)
}

#[tauri::command(async)]
pub fn delete_app(id: String) -> Result<(), String> {
    delete::delete_app(id)
}
