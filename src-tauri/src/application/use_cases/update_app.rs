use crate::application::dto::UpdateAppCommand;
use crate::domains::apps::ports::find_app_index;
use crate::domains::apps::{
    is_allowed_icon_extension, validate_user_name, AppEntry, AppStoreRepository,
    DesktopEntryWriter, IconAction, IconStore, ManagedPathResolver, MetadataExtractor,
};
use std::path::PathBuf;

pub fn execute(
    store: &dyn AppStoreRepository,
    paths: &dyn ManagedPathResolver,
    icons: &dyn IconStore,
    metadata: &dyn MetadataExtractor,
    desktop: &dyn DesktopEntryWriter,
    cmd: UpdateAppCommand,
) -> Result<AppEntry, String> {
    validate_user_name(&cmd.name)?;
    let icon_action = IconAction::parse(&cmd.icon_action, cmd.icon_source_path)?;

    let mut data = store.load().data;
    let idx = find_app_index(&data.apps, &cmd.id)?;

    let mut entry = data.apps[idx].clone();
    entry.name = cmd.name.trim().to_string();

    let icons_dir = paths.icons_dir();
    match icon_action {
        IconAction::Keep => {}
        IconAction::Reset => {
            icons.remove_managed_icons(&icons_dir, &cmd.id);
            let meta = metadata.extract_metadata(PathBuf::from(&entry.appimage_path).as_path());
            entry.startup_wm_class = meta.startup_wm_class;
            let new_icon = if let Some(extracted) = meta.icon_file {
                match icons.copy_icon(&extracted, &icons_dir, &cmd.id) {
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
        IconAction::Set(src_path) => {
            if !src_path.exists() {
                return Err("El archivo de ícono no existe".into());
            }
            let ext = src_path.extension().and_then(|e| e.to_str()).unwrap_or("");
            if !is_allowed_icon_extension(ext) {
                return Err(
                    "Formato de ícono no permitido. Usa PNG, SVG, SVGZ, XPM, JPG, JPEG, WEBP, ICO o BMP."
                        .into(),
                );
            }
            icons.remove_managed_icons(&icons_dir, &cmd.id);
            let new_icon = icons.copy_icon(&src_path, &icons_dir, &cmd.id)?;
            entry.icon_path = new_icon.map(|p| p.to_string_lossy().to_string());
        }
    }

    let script_path = PathBuf::from(&entry.script_path);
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
