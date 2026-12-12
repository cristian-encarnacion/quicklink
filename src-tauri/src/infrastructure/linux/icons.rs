use crate::domains::apps::{is_allowed_icon_extension, IconStore};
use std::fs;
use std::path::{Path, PathBuf};

#[derive(Debug, Clone, Default)]
pub struct ManagedIconStore;

impl IconStore for ManagedIconStore {
    fn copy_icon(
        &self,
        src: &Path,
        icons_dir: &Path,
        id: &str,
    ) -> Result<Option<PathBuf>, String> {
        copy_icon(src, icons_dir, id)
    }

    fn remove_managed_icons(&self, icons_dir: &Path, id: &str) {
        remove_managed_icons(icons_dir, id)
    }
}

pub fn icon_dest_path(icons_dir: &Path, id: &str, ext: &str) -> PathBuf {
    icons_dir.join(format!("{id}.{}", ext.to_ascii_lowercase()))
}

pub fn copy_icon(src: &Path, icons_dir: &Path, id: &str) -> Result<Option<PathBuf>, String> {
    let ext = src
        .extension()
        .and_then(|e| e.to_str())
        .unwrap_or("")
        .to_ascii_lowercase();
    if !is_allowed_icon_extension(&ext) {
        return Err("Formato de ícono no permitido".into());
    }
    fs::create_dir_all(icons_dir).map_err(|e| e.to_string())?;
    let dest = icon_dest_path(icons_dir, id, &ext);
    fs::copy(src, &dest).map_err(|e| e.to_string())?;
    Ok(Some(dest))
}

pub fn remove_managed_icons(icons_dir: &Path, id: &str) {
    if let Ok(entries) = fs::read_dir(icons_dir) {
        for entry in entries.flatten() {
            let path = entry.path();
            if let Some(stem) = path.file_stem().and_then(|s| s.to_str()) {
                if stem == id {
                    if let Some(ext) = path.extension().and_then(|e| e.to_str()) {
                        if is_allowed_icon_extension(ext) {
                            let _ = fs::remove_file(path);
                        }
                    }
                }
            }
        }
    }
}
