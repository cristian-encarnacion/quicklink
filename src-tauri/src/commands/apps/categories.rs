use super::paths::config_dir;
use crate::store;
use crate::store::schema::AppEntry;

pub fn add_category(name: String) -> Result<Vec<String>, String> {
    let trimmed = name.trim();
    if trimmed.is_empty() {
        return Err("El nombre de la categoría no puede estar vacío".into());
    }
    let cfg = config_dir();
    let mut data = store::load(&cfg).data;
    store::add_category(&mut data, trimmed);
    store::save(&cfg, &data).map_err(|e| e.to_string())?;
    Ok(data.categorias)
}

pub fn update_app_categories(id: String, categorias: Vec<String>) -> Result<AppEntry, String> {
    let cfg = config_dir();
    let mut data = store::load(&cfg).data;
    let idx = data
        .apps
        .iter()
        .position(|a| a.id == id)
        .ok_or_else(|| "Aplicación no encontrada".to_string())?;

    data.apps[idx].categorias = categorias;
    let entry = data.apps[idx].clone();

    store::save(&cfg, &data).map_err(|e| e.to_string())?;
    Ok(entry)
}
