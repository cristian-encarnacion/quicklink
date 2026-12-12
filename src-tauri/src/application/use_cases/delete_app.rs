use crate::domains::apps::ports::find_app_index;
use crate::domains::apps::{AppStoreRepository, ManagedPathResolver};

pub fn execute(
    store: &dyn AppStoreRepository,
    paths: &dyn ManagedPathResolver,
    id: String,
) -> Result<(), String> {
    let mut data = store.load().data;
    let idx = find_app_index(&data.apps, &id)?;
    let entry = data.apps[idx].clone();

    let appimage_path = paths.ensure_managed_path(&entry.appimage_path, &paths.applications_dir())?;
    let script_path = paths.ensure_managed_path(&entry.script_path, &paths.bin_dir())?;
    let desk_dir = paths.desktop_entries_dir();
    let desktop_path = paths.ensure_managed_path(&entry.desktop_path, &desk_dir)?;

    let expected_desktop = desk_dir.join(format!("quicklink-{}.desktop", entry.id));
    let expected_desktop_canon = if expected_desktop.exists() {
        expected_desktop.canonicalize().map_err(|e| e.to_string())?
    } else {
        paths.ensure_managed_path(&expected_desktop.to_string_lossy(), &desk_dir)?
    };
    if desktop_path != expected_desktop_canon {
        return Err(
            "La ruta del acceso directo no corresponde a la aplicación administrada".into(),
        );
    }

    let icon_path = match &entry.icon_path {
        Some(p) => Some(paths.ensure_managed_path(p, &paths.icons_dir())?),
        None => None,
    };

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
    store.save(&data)?;
    Ok(())
}
