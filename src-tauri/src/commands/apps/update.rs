use super::paths::{config_dir, icons_dir};
use crate::services::{
    copy, desktop_entry, icons, integrity, launcher_script, metadata, validation,
};
use crate::store;
use crate::store::schema::{AppEntry, StoreData};
use std::path::PathBuf;

pub fn update_app(
    id: String,
    name: String,
    icon_action: String,
    icon_source_path: Option<String>,
) -> Result<AppEntry, String> {
    validation::validate_user_name(&name)?;

    let cfg = config_dir();
    let mut data: StoreData = store::load(&cfg).data;
    let idx = data
        .apps
        .iter()
        .position(|a| a.id == id)
        .ok_or_else(|| "Aplicación no encontrada".to_string())?;

    let mut entry = data.apps[idx].clone();
    entry.name = name.trim().to_string();

    match icon_action.as_str() {
        "keep" => {}
        "reset" => {
            icons::remove_managed_icons(&icons_dir(), &id);
            let meta = metadata::extract_metadata(PathBuf::from(&entry.appimage_path).as_path());
            entry.startup_wm_class = meta.startup_wm_class;
            let new_icon = if let Some(extracted) = meta.icon_file {
                match icons::copy_icon(&extracted, &icons_dir(), &id) {
                    Ok(p) => {
                        let _ = std::fs::remove_file(&extracted);
                        p
                    }
                    Err(_) => None,
                }
            } else {
                None
            };
            entry.icon_path = new_icon.map(|p| p.to_string_lossy().to_string());
        }
        "set" => {
            let src = icon_source_path.ok_or_else(|| "No se seleccionó un ícono".to_string())?;
            let src_path = PathBuf::from(src);
            if !src_path.exists() {
                return Err("El archivo de ícono no existe".into());
            }
            let ext = src_path.extension().and_then(|e| e.to_str()).unwrap_or("");
            if !validation::is_allowed_icon_extension(ext) {
                return Err(
                    "Formato de ícono no permitido. Usa PNG, SVG, SVGZ, XPM, JPG, JPEG, WEBP, ICO o BMP."
                        .into(),
                );
            }
            icons::remove_managed_icons(&icons_dir(), &id);
            let new_icon = icons::copy_icon(&src_path, &icons_dir(), &id)?;
            entry.icon_path = new_icon.map(|p| p.to_string_lossy().to_string());
        }
        _ => return Err("Acción de ícono no válida".into()),
    }

    let script_path = PathBuf::from(&entry.script_path);
    let desktop_path = PathBuf::from(&entry.desktop_path);
    let icon_path = entry.icon_path.as_ref().map(PathBuf::from);
    desktop_entry::write_desktop_entry(
        &desktop_path,
        &entry.name,
        &script_path,
        icon_path.as_deref(),
        entry.startup_wm_class.as_deref(),
    )
    .map_err(|e| e.to_string())?;

    data.apps[idx] = entry.clone();
    store::save(&cfg, &data).map_err(|e| e.to_string())?;
    Ok(entry)
}

// Reemplaza el AppImage administrado y vuelve a extraer metadatos: operación pesada.
pub fn update_app_version(id: String, source_path: String) -> Result<AppEntry, String> {
    let source = PathBuf::from(&source_path);
    if !source.exists() {
        return Err("El archivo seleccionado no existe".into());
    }
    let ext = source
        .extension()
        .and_then(|e| e.to_str())
        .unwrap_or("")
        .to_ascii_lowercase();
    if ext != "appimage" {
        return Err("Solo se permiten archivos .AppImage".into());
    }

    let cfg = config_dir();
    let mut data: StoreData = store::load(&cfg).data;
    let idx = data
        .apps
        .iter()
        .position(|a| a.id == id)
        .ok_or_else(|| "Aplicación no encontrada".to_string())?;

    let mut entry = data.apps[idx].clone();
    let managed_appimage = PathBuf::from(&entry.appimage_path);

    copy::copy_appimage(&source, &managed_appimage).map_err(|e| e.to_string())?;

    // Recalcula el checksum del nuevo AppImage para futuras verificaciones de integridad.
    let new_checksum = integrity::sha256_file(&managed_appimage).map_err(|e| e.to_string())?;

    // Guarda la versión actual en el historial antes de reemplazar.
    if let Some(v) = &entry.version {
        if !entry.version_historial.contains(v) {
            entry.version_historial.push(v.clone());
        }
    }

    // Update version and window class from the new AppImage, but keep personalized name and icon.
    let meta = metadata::extract_metadata(&managed_appimage);
    entry.version = meta.version;
    entry.startup_wm_class = meta.startup_wm_class;
    entry.checksum = Some(new_checksum);
    if let Some(extracted) = meta.icon_file {
        let _ = std::fs::remove_file(extracted);
    }

    let script_path = PathBuf::from(&entry.script_path);
    launcher_script::write_script(&script_path, &managed_appimage).map_err(|e| e.to_string())?;

    let desktop_path = PathBuf::from(&entry.desktop_path);
    let icon_path = entry.icon_path.as_ref().map(PathBuf::from);
    desktop_entry::write_desktop_entry(
        &desktop_path,
        &entry.name,
        &script_path,
        icon_path.as_deref(),
        entry.startup_wm_class.as_deref(),
    )
    .map_err(|e| e.to_string())?;

    data.apps[idx] = entry.clone();
    store::save(&cfg, &data).map_err(|e| e.to_string())?;
    Ok(entry)
}
