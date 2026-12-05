use super::paths::{
    applications_dir, bin_dir, config_dir, desktop_entries_dir, ensure_managed_path, icons_dir,
};
use crate::store;
use crate::store::schema::StoreData;

pub fn delete_app(id: String) -> Result<(), String> {
    let cfg = config_dir();
    let mut data: StoreData = store::load(&cfg).data;
    let idx = data
        .apps
        .iter()
        .position(|a| a.id == id)
        .ok_or_else(|| "Aplicación no encontrada".to_string())?;
    let entry = data.apps[idx].clone();

    let apps_dir = applications_dir();
    let ico_dir = icons_dir();
    let b_dir = bin_dir();
    let desk_dir = desktop_entries_dir();

    let appimage_path = ensure_managed_path(&entry.appimage_path, &apps_dir)?;
    let script_path = ensure_managed_path(&entry.script_path, &b_dir)?;
    let desktop_path = ensure_managed_path(&entry.desktop_path, &desk_dir)?;
    // Desktop file must be the managed one for this id.
    let expected_desktop = desk_dir.join(format!("quicklink-{}.desktop", entry.id));
    let expected_desktop_canon = if expected_desktop.exists() {
        expected_desktop.canonicalize().map_err(|e| e.to_string())?
    } else {
        ensure_managed_path(&expected_desktop.to_string_lossy(), &desk_dir)?
    };
    if desktop_path != expected_desktop_canon {
        return Err(
            "La ruta del acceso directo no corresponde a la aplicación administrada".into(),
        );
    }

    let icon_path = match &entry.icon_path {
        Some(p) => Some(ensure_managed_path(p, &ico_dir)?),
        None => None,
    };

    // All validated: delete managed files (ignore missing), then remove from store.
    if appimage_path.exists() {
        std::fs::remove_file(&appimage_path).map_err(|e| e.to_string())?;
    }
    if script_path.exists() {
        std::fs::remove_file(&script_path).map_err(|e| e.to_string())?;
    }
    if desktop_path.exists() {
        std::fs::remove_file(&desktop_path).map_err(|e| e.to_string())?;
    }
    if let Some(icon) = icon_path {
        if icon.exists() {
            std::fs::remove_file(&icon).map_err(|e| e.to_string())?;
        }
    }

    data.apps.remove(idx);
    store::save(&cfg, &data).map_err(|e| e.to_string())?;
    Ok(())
}
