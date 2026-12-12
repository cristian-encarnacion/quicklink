use crate::domains::apps::ports::find_app_index;
use crate::domains::apps::{
    AppStoreRepository, DesktopEntryWriter, IntegrityChecker, LauncherScriptWriter,
    ManagedPathResolver, MetadataExtractor, SystemLauncher,
};
use std::path::PathBuf;

#[allow(clippy::too_many_arguments)]
pub fn execute(
    store: &dyn AppStoreRepository,
    paths: &dyn ManagedPathResolver,
    integrity: &dyn IntegrityChecker,
    scripts: &dyn LauncherScriptWriter,
    metadata: &dyn MetadataExtractor,
    desktop: &dyn DesktopEntryWriter,
    launcher: &dyn SystemLauncher,
    id: String,
) -> Result<(), String> {
    let mut loaded = store.load();
    let idx = find_app_index(&loaded.data.apps, &id)?;
    let mut app = loaded.data.apps[idx].clone();

    let script_path = paths.ensure_managed_path(&app.script_path, &paths.bin_dir())?;
    let appimage_path = paths.ensure_managed_path(&app.appimage_path, &paths.applications_dir())?;
    let desktop_path =
        paths.ensure_managed_path(&app.desktop_path, &paths.desktop_entries_dir())?;

    if let Some(expected_checksum) = &app.checksum {
        let valid = integrity.verify_checksum(&appimage_path, expected_checksum)?;
        if !valid {
            return Err(
                "El archivo AppImage ha sido modificado o está corrupto. No se puede abrir."
                    .to_string(),
            );
        }
    }

    scripts.write_script(&script_path, &appimage_path)?;

    let needs_refresh = std::fs::read_to_string(&desktop_path)
        .map(|content| !content.contains("StartupNotify=true"))
        .unwrap_or(true);
    if needs_refresh {
        let meta = metadata.extract_metadata(&appimage_path);
        app.startup_wm_class = meta.startup_wm_class;
        let icon_path = app.icon_path.as_ref().map(PathBuf::from);
        desktop.write_desktop_entry(
            &desktop_path,
            &app.name,
            &script_path,
            icon_path.as_deref(),
            app.startup_wm_class.as_deref(),
        )?;
        loaded.data.apps[idx] = app;
        let _ = store.save(&loaded.data);
    }

    launcher.launch(&desktop_path, &script_path)
}
