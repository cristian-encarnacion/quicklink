use crate::application::{AppUseCases, QuickLinkApplication};
use crate::infrastructure::linux::{
    AtomicAppImageCopier, BashLauncherScriptWriter, GioSystemLauncher, ManagedIconStore,
    Sha256IntegrityChecker, SquashfsMetadataExtractor, XdgDesktopEntryWriter,
};
use crate::infrastructure::paths::ManagedPaths;
use crate::infrastructure::store::JsonAppStore;
use std::sync::Arc;

pub fn build_linux_application() -> Arc<dyn AppUseCases> {
    let paths = ManagedPaths;
    let store = JsonAppStore::new(paths.config_dir());
    Arc::new(QuickLinkApplication {
        store,
        paths,
        copier: AtomicAppImageCopier,
        metadata: SquashfsMetadataExtractor,
        icons: ManagedIconStore,
        scripts: BashLauncherScriptWriter,
        desktop: XdgDesktopEntryWriter,
        integrity: Sha256IntegrityChecker,
        launcher: GioSystemLauncher,
    })
}
