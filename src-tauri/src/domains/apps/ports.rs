use crate::domains::apps::model::{AppEntry, AppMetadata, StoreData, StoreLoad};
use std::path::{Path, PathBuf};

pub trait AppStoreRepository: Send + Sync {
    fn load(&self) -> StoreLoad;
    fn save(&self, data: &StoreData) -> Result<(), String>;
}

pub trait ManagedPathResolver: Send + Sync {
    fn applications_dir(&self) -> PathBuf;
    fn desktop_entries_dir(&self) -> PathBuf;
    fn icons_dir(&self) -> PathBuf;
    fn bin_dir(&self) -> PathBuf;
    fn generate_id(&self) -> String;
    fn ensure_managed_path(&self, path_str: &str, base: &Path) -> Result<PathBuf, String>;
    fn ensure_workspace_dirs(&self) -> Result<(), String>;
}

pub trait AppImageCopier: Send + Sync {
    fn copy_appimage(&self, src: &Path, dest: &Path) -> Result<(), String>;
}

pub trait MetadataExtractor: Send + Sync {
    fn extract_metadata(&self, appimage_path: &Path) -> AppMetadata;
}

pub trait IconStore: Send + Sync {
    fn copy_icon(&self, src: &Path, icons_dir: &Path, id: &str)
        -> Result<Option<PathBuf>, String>;
    fn remove_managed_icons(&self, icons_dir: &Path, id: &str);
}

pub trait LauncherScriptWriter: Send + Sync {
    fn write_script(&self, script_path: &Path, appimage_path: &Path) -> Result<(), String>;
}

pub trait DesktopEntryWriter: Send + Sync {
    fn write_desktop_entry(
        &self,
        path: &Path,
        name: &str,
        exec: &Path,
        icon: Option<&Path>,
        startup_wm_class: Option<&str>,
    ) -> Result<(), String>;
}

pub trait IntegrityChecker: Send + Sync {
    fn sha256_file(&self, path: &Path) -> Result<String, String>;
    fn verify_checksum(&self, path: &Path, expected: &str) -> Result<bool, String>;
}

pub trait SystemLauncher: Send + Sync {
    fn launch(&self, desktop_path: &Path, script_path: &Path) -> Result<(), String>;
}

pub fn find_app_index(apps: &[AppEntry], id: &str) -> Result<usize, String> {
    apps.iter()
        .position(|a| a.id == id)
        .ok_or_else(|| "Aplicación no encontrada".to_string())
}
