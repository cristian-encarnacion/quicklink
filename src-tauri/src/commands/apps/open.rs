use super::paths::{
    applications_dir, bin_dir, config_dir, desktop_entries_dir, ensure_managed_path,
};
use crate::services::{desktop_entry, integrity, launcher_script, metadata};
use crate::store;
use std::path::{Path, PathBuf};
use std::process::Command;

// Extrae metadatos y lanza un proceso: se invoca fuera del hilo principal.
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
