use super::paths::{
    applications_dir, bin_dir, config_dir, desktop_entries_dir, generate_id, icons_dir,
};
use crate::services::{copy, desktop_entry, icons, integrity, launcher_script, metadata};
use crate::store;
use crate::store::schema::{AppEntry, StoreData};
use std::path::PathBuf;

// Copia y extrae metadatos de un AppImage: puede tardar varios segundos.
pub fn import_app(source_path: String) -> Result<AppEntry, String> {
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
    let apps_dir = applications_dir();
    std::fs::create_dir_all(&apps_dir).map_err(|e| e.to_string())?;
    std::fs::create_dir_all(icons_dir()).map_err(|e| e.to_string())?;
    std::fs::create_dir_all(bin_dir()).map_err(|e| e.to_string())?;
    std::fs::create_dir_all(desktop_entries_dir()).map_err(|e| e.to_string())?;

    let id = generate_id();
    let managed_appimage = apps_dir.join(format!("{id}.AppImage"));

    // Calcula el checksum SHA-256 del archivo fuente antes de copiarlo,
    // para poder verificar su integridad en futuras aperturas o actualizaciones.
    let checksum = integrity::sha256_file(&source).map_err(|e| e.to_string())?;

    copy::copy_appimage(&source, &managed_appimage).map_err(|e| e.to_string())?;

    let meta = metadata::extract_metadata(&managed_appimage);
    let name = if meta.name.trim().is_empty() {
        source
            .file_stem()
            .and_then(|s| s.to_str())
            .unwrap_or("Aplicación")
            .to_string()
    } else {
        meta.name
    };
    // Keep user-facing name reasonable but do not hard-fail import on strict naming for metadata;
    // validation rules are enforced on explicit edits.
    let display_name = name;

    let icon_path = if let Some(extracted) = meta.icon_file {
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

    let script_path = bin_dir().join(format!("{id}.sh"));
    launcher_script::write_script(&script_path, &managed_appimage).map_err(|e| e.to_string())?;

    let desktop_path = desktop_entries_dir().join(format!("quicklink-{id}.desktop"));
    desktop_entry::write_desktop_entry(
        &desktop_path,
        &display_name,
        &script_path,
        icon_path.as_deref(),
        meta.startup_wm_class.as_deref(),
    )
    .map_err(|e| e.to_string())?;

    let entry = AppEntry {
        id: id.clone(),
        name: display_name,
        version: meta.version,
        icon_path: icon_path.map(|p| p.to_string_lossy().to_string()),
        startup_wm_class: meta.startup_wm_class,
        checksum: Some(checksum),
        categorias: vec![],
        version_historial: vec![],
        appimage_path: managed_appimage.to_string_lossy().to_string(),
        desktop_path: desktop_path.to_string_lossy().to_string(),
        script_path: script_path.to_string_lossy().to_string(),
    };

    let loaded = store::load(&cfg);
    let mut data: StoreData = loaded.data;
    // Never overwrite with empty list unintentionally; preserve existing apps.
    data.apps.push(entry.clone());
    store::save(&cfg, &data).map_err(|e| e.to_string())?;

    Ok(entry)
}
