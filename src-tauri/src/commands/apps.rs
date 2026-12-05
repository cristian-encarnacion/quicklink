use crate::services::{
    copy, desktop_entry, icons, integrity, launcher_script, metadata, validation,
};
use crate::store;
use crate::store::schema::{AppEntry, StoreData};
use std::path::{Path, PathBuf};
use std::process::Command;
use std::time::{SystemTime, UNIX_EPOCH};

fn config_dir() -> PathBuf {
    dirs::config_dir()
        .unwrap_or_else(|| PathBuf::from("."))
        .join("quicklink")
}

fn applications_dir() -> PathBuf {
    dirs::home_dir()
        .unwrap_or_else(|| PathBuf::from("."))
        .join("Applications")
}

fn desktop_entries_dir() -> PathBuf {
    dirs::data_dir()
        .unwrap_or_else(|| {
            dirs::home_dir()
                .unwrap_or_else(|| PathBuf::from("."))
                .join(".local/share")
        })
        .join("applications")
}

fn icons_dir() -> PathBuf {
    config_dir().join("icons")
}

fn bin_dir() -> PathBuf {
    config_dir().join("bin")
}

fn generate_id() -> String {
    let nanos = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_nanos();
    format!("app-{nanos}")
}

#[tauri::command]
pub fn list_apps() -> Vec<AppEntry> {
    let dir = config_dir();
    let loaded = store::load(&dir);
    loaded.data.apps
}

/// Categorías creadas por el usuario, aunque todavía no estén asignadas a una app.
#[tauri::command]
pub fn list_categories() -> Vec<String> {
    store::load(&config_dir()).data.categorias
}

#[tauri::command]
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

// Ejecuta fuera del hilo principal: extrae metadatos y lanza un proceso.
#[tauri::command(async)]
pub fn open_app(id: String) -> Result<(), String> {
    let dir = config_dir();
    let mut loaded = store::load(&dir);
    let idx = loaded
        .data
        .apps
        .iter()
        .position(|a| a.id == id)
        .ok_or_else(|| "Aplicación no encontrada".to_string())?;
    let mut app = loaded.data.apps[idx].clone();

    let apps_dir = applications_dir();
    let b_dir = bin_dir();
    let desk_dir = desktop_entries_dir();

    let script_path = ensure_managed_path(&app.script_path, &b_dir)?;
    let appimage_path = ensure_managed_path(&app.appimage_path, &apps_dir)?;
    let desktop_path = ensure_managed_path(&app.desktop_path, &desk_dir)?;

    // Verifica la integridad del AppImage gestionado antes de ejecutarlo.
    if let Some(expected_checksum) = &app.checksum {
        let valid = integrity::verify_checksum(&appimage_path, expected_checksum)
            .map_err(|e| format!("No se pudo verificar la integridad: {e}"))?;
        if !valid {
            return Err(
                "El archivo AppImage ha sido modificado o está corrupto. No se puede abrir."
                    .to_string(),
            );
        }
    }

    launcher_script::write_script(&script_path, &appimage_path).map_err(|e| e.to_string())?;

    // Legacy .desktop files predate StartupNotify/StartupWMClass. Regenerate once
    // so the window manager can associate the running app with its launcher.
    let needs_refresh = std::fs::read_to_string(&desktop_path)
        .map(|content| !content.contains("StartupNotify=true"))
        .unwrap_or(true);
    if needs_refresh {
        let meta = metadata::extract_metadata(&appimage_path);
        app.startup_wm_class = meta.startup_wm_class;
        let icon_path = app.icon_path.as_ref().map(PathBuf::from);
        desktop_entry::write_desktop_entry(
            &desktop_path,
            &app.name,
            &script_path,
            icon_path.as_deref(),
            app.startup_wm_class.as_deref(),
        )
        .map_err(|e| e.to_string())?;
        loaded.data.apps[idx] = app.clone();
        let _ = store::save(&dir, &loaded.data);
    }

    launch_desktop_entry(&desktop_path, &script_path)
}

/// Prefer launching through the .desktop file so the desktop environment can
/// match the window with its launcher. Fall back to the script when gio is absent.
fn launch_desktop_entry(desktop_path: &Path, script_path: &Path) -> Result<(), String> {
    match Command::new("gio").arg("launch").arg(desktop_path).spawn() {
        Ok(_) => Ok(()),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Command::new(script_path)
            .spawn()
            .map(|_| ())
            .map_err(|e| format!("No se pudo iniciar la aplicación: {e}")),
        Err(e) => Err(format!("No se pudo iniciar la aplicación: {e}")),
    }
}

// Copia y extrae metadatos de un AppImage: puede tardar varios segundos.
#[tauri::command(async)]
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
    // validation rules are enforced on explicit edits (R4).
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

#[tauri::command(async)]
pub fn update_app(
    id: String,
    name: String,
    icon_action: String,
    icon_source_path: Option<String>,
) -> Result<AppEntry, String> {
    validation::validate_user_name(&name)?;

    let cfg = config_dir();
    let loaded = store::load(&cfg);
    let mut data: StoreData = loaded.data;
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

#[tauri::command]
pub fn update_app_categories(id: String, categorias: Vec<String>) -> Result<AppEntry, String> {
    let cfg = config_dir();
    let loaded = store::load(&cfg);
    let mut data: StoreData = loaded.data;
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

// Reemplaza el AppImage administrado y vuelve a extraer metadatos: operación pesada.
#[tauri::command(async)]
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
    let loaded = store::load(&cfg);
    let mut data: StoreData = loaded.data;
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

fn ensure_managed_path(path_str: &str, base: &PathBuf) -> Result<PathBuf, String> {
    std::fs::create_dir_all(base).map_err(|e| e.to_string())?;
    let base_canon = base
        .canonicalize()
        .map_err(|e| format!("No se pudo validar el directorio base: {e}"))?;
    let path = PathBuf::from(path_str);
    let candidate = if path.is_absolute() {
        path
    } else {
        base_canon.join(path)
    };
    let checked = if candidate.exists() {
        candidate
            .canonicalize()
            .map_err(|e| format!("No se pudo validar la ruta: {e}"))?
    } else {
        // Lexical containment check for non-existing targets.
        let mut out = PathBuf::new();
        for comp in candidate.components() {
            use std::path::Component;
            match comp {
                Component::Prefix(p) => out.push(p.as_os_str()),
                Component::RootDir => out.push(std::path::MAIN_SEPARATOR.to_string()),
                Component::CurDir => {}
                Component::ParentDir => {
                    out.pop();
                }
                Component::Normal(p) => out.push(p),
            }
        }
        out
    };
    if checked.starts_with(&base_canon) {
        Ok(checked)
    } else {
        Err("La ruta está fuera del directorio permitido".into())
    }
}

#[tauri::command(async)]
pub fn delete_app(id: String) -> Result<(), String> {
    let cfg = config_dir();
    let loaded = store::load(&cfg);
    let mut data: StoreData = loaded.data;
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
