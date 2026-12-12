use crate::domains::apps::ports::find_app_index;
use crate::domains::apps::{
    push_version_history, validate_appimage_path, AppEntry, AppImageCopier, AppStoreRepository,
    DesktopEntryWriter, IntegrityChecker, LauncherScriptWriter, MetadataExtractor,
};
use std::path::PathBuf;

#[allow(clippy::too_many_arguments)]
pub fn execute(
    store: &dyn AppStoreRepository,
    copier: &dyn AppImageCopier,
    integrity: &dyn IntegrityChecker,
    metadata: &dyn MetadataExtractor,
    scripts: &dyn LauncherScriptWriter,
    desktop: &dyn DesktopEntryWriter,
    id: String,
    source_path: String,
) -> Result<AppEntry, String> {
    let source = PathBuf::from(&source_path);
    validate_appimage_path(&source)?;

    let mut data = store.load().data;
    let idx = find_app_index(&data.apps, &id)?;

    let mut entry = data.apps[idx].clone();
    let managed_appimage = PathBuf::from(&entry.appimage_path);

    copier.copy_appimage(&source, &managed_appimage)?;
    let new_checksum = integrity.sha256_file(&managed_appimage)?;

    push_version_history(&mut entry.version_historial, &entry.version);

    let meta = metadata.extract_metadata(&managed_appimage);
    entry.version = meta.version;
    entry.startup_wm_class = meta.startup_wm_class;
    entry.checksum = Some(new_checksum);
    if let Some(extracted) = meta.icon_file {
        let _ = std::fs::remove_file(extracted);
    }

    let script_path = PathBuf::from(&entry.script_path);
    scripts.write_script(&script_path, &managed_appimage)?;

    let desktop_path = PathBuf::from(&entry.desktop_path);
    let icon_path = entry.icon_path.as_ref().map(PathBuf::from);
    desktop.write_desktop_entry(
        &desktop_path,
        &entry.name,
        &script_path,
        icon_path.as_deref(),
        entry.startup_wm_class.as_deref(),
    )?;

    data.apps[idx] = entry.clone();
    store.save(&data)?;
    Ok(entry)
}
