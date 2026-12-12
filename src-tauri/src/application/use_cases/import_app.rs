use crate::domains::apps::{
    managed_binary_filename, resolve_display_name, validate_appimage_path, AppEntry,
    AppImageCopier, AppStoreRepository, DesktopEntryWriter, IconStore, IntegrityChecker,
    LauncherScriptWriter, ManagedPathResolver, MetadataExtractor,
};
use std::path::PathBuf;

#[allow(clippy::too_many_arguments)]
pub fn execute(
    store: &dyn AppStoreRepository,
    paths: &dyn ManagedPathResolver,
    integrity: &dyn IntegrityChecker,
    copier: &dyn AppImageCopier,
    metadata: &dyn MetadataExtractor,
    icons: &dyn IconStore,
    scripts: &dyn LauncherScriptWriter,
    desktop: &dyn DesktopEntryWriter,
    source_path: String,
) -> Result<AppEntry, String> {
    let source = PathBuf::from(&source_path);
    validate_appimage_path(&source)?;
    paths.ensure_workspace_dirs()?;

    let id = paths.generate_id();
    let managed_appimage = paths
        .applications_dir()
        .join(managed_binary_filename(&id, &source));

    let checksum = integrity.sha256_file(&source)?;
    copier.copy_appimage(&source, &managed_appimage)?;

    let meta = metadata.extract_metadata(&managed_appimage);
    let display_name = resolve_display_name(&meta.name, &source);

    let icons_dir = paths.icons_dir();
    let icon_path = if let Some(extracted) = meta.icon_file {
        match icons.copy_icon(&extracted, &icons_dir, &id) {
            Ok(p) => {
                let _ = std::fs::remove_file(&extracted);
                p
            }
            Err(_) => None,
        }
    } else {
        None
    };

    let script_path = paths.bin_dir().join(format!("{id}.sh"));
    scripts.write_script(&script_path, &managed_appimage)?;

    let desktop_path = paths
        .desktop_entries_dir()
        .join(format!("quicklink-{id}.desktop"));
    desktop.write_desktop_entry(
        &desktop_path,
        &display_name,
        &script_path,
        icon_path.as_deref(),
        meta.startup_wm_class.as_deref(),
    )?;

    let entry = AppEntry {
        id,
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

    let mut data = store.load().data;
    data.apps.push(entry.clone());
    store.save(&data)?;

    Ok(entry)
}
