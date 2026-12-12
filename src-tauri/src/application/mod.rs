pub mod dto;
pub mod use_cases;

use crate::domains::apps::{
    AppEntry, AppImageCopier, AppStoreRepository, DesktopEntryWriter, IconStore, IntegrityChecker,
    LauncherScriptWriter, ManagedPathResolver, MetadataExtractor, StoreStatus, SystemLauncher,
};
use dto::UpdateAppCommand;

/// Puerto de entrada único de la Capa de Aplicación (DIP/ISP).
pub trait AppUseCases: Send + Sync {
    fn get_store_status(&self) -> StoreStatus;
    fn list_apps(&self) -> Vec<AppEntry>;
    fn list_categories(&self) -> Vec<String>;
    fn add_category(&self, name: String) -> Result<Vec<String>, String>;
    fn rename_category(&self, old_name: String, new_name: String) -> Result<Vec<String>, String>;
    fn delete_category(&self, name: String) -> Result<Vec<String>, String>;
    fn update_app_categories(
        &self,
        id: String,
        categorias: Vec<String>,
    ) -> Result<AppEntry, String>;
    fn open_app(&self, id: String) -> Result<(), String>;
    fn import_app(&self, source_path: String) -> Result<AppEntry, String>;
    fn update_app(&self, cmd: UpdateAppCommand) -> Result<AppEntry, String>;
    fn update_app_version(&self, id: String, source_path: String) -> Result<AppEntry, String>;
    fn delete_app(&self, id: String) -> Result<(), String>;
}

/// Capa de Aplicación Única: depende exclusivamente de abstracciones de dominio (DIP).
pub struct QuickLinkApplication<R, P, C, M, I, L, D, H, S> {
    pub store: R,
    pub paths: P,
    pub copier: C,
    pub metadata: M,
    pub icons: I,
    pub scripts: L,
    pub desktop: D,
    pub integrity: H,
    pub launcher: S,
}

impl<R, P, C, M, I, L, D, H, S> AppUseCases for QuickLinkApplication<R, P, C, M, I, L, D, H, S>
where
    R: AppStoreRepository,
    P: ManagedPathResolver,
    C: AppImageCopier,
    M: MetadataExtractor,
    I: IconStore,
    L: LauncherScriptWriter,
    D: DesktopEntryWriter,
    H: IntegrityChecker,
    S: SystemLauncher,
{
    fn get_store_status(&self) -> StoreStatus {
        use_cases::get_store_status::execute(&self.store)
    }

    fn list_apps(&self) -> Vec<AppEntry> {
        use_cases::list_apps::execute(&self.store)
    }

    fn list_categories(&self) -> Vec<String> {
        use_cases::list_categories::execute(&self.store)
    }

    fn add_category(&self, name: String) -> Result<Vec<String>, String> {
        use_cases::add_category::execute(&self.store, name)
    }

    fn rename_category(&self, old_name: String, new_name: String) -> Result<Vec<String>, String> {
        use_cases::rename_category::execute(&self.store, old_name, new_name)
    }

    fn delete_category(&self, name: String) -> Result<Vec<String>, String> {
        use_cases::delete_category::execute(&self.store, name)
    }

    fn update_app_categories(
        &self,
        id: String,
        categorias: Vec<String>,
    ) -> Result<AppEntry, String> {
        use_cases::update_app_categories::execute(&self.store, id, categorias)
    }

    fn open_app(&self, id: String) -> Result<(), String> {
        use_cases::open_app::execute(
            &self.store,
            &self.paths,
            &self.integrity,
            &self.scripts,
            &self.metadata,
            &self.desktop,
            &self.launcher,
            id,
        )
    }

    fn import_app(&self, source_path: String) -> Result<AppEntry, String> {
        use_cases::import_app::execute(
            &self.store,
            &self.paths,
            &self.integrity,
            &self.copier,
            &self.metadata,
            &self.icons,
            &self.scripts,
            &self.desktop,
            source_path,
        )
    }

    fn update_app(&self, cmd: UpdateAppCommand) -> Result<AppEntry, String> {
        use_cases::update_app::execute(
            &self.store,
            &self.paths,
            &self.icons,
            &self.metadata,
            &self.desktop,
            cmd,
        )
    }

    fn update_app_version(&self, id: String, source_path: String) -> Result<AppEntry, String> {
        use_cases::update_app_version::execute(
            &self.store,
            &self.copier,
            &self.integrity,
            &self.metadata,
            &self.scripts,
            &self.desktop,
            id,
            source_path,
        )
    }

    fn delete_app(&self, id: String) -> Result<(), String> {
        use_cases::delete_app::execute(&self.store, &self.paths, id)
    }
}
