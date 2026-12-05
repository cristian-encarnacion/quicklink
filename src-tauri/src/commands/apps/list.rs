use super::paths::config_dir;
use crate::store;
use crate::store::schema::AppEntry;

pub fn list_apps() -> Vec<AppEntry> {
    let dir = config_dir();
    let loaded = store::load(&dir);
    loaded.data.apps
}

/// Categorías creadas por el usuario, aunque todavía no estén asignadas a una app.
pub fn list_categories() -> Vec<String> {
    store::load(&config_dir()).data.categorias
}
