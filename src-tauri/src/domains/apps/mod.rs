pub mod model;
pub mod ports;
pub mod rules;

pub use model::{
    AppEntry, AppMetadata, IconAction, StoreData, StoreLoad, StoreStatus, CURRENT_SCHEMA_VERSION,
};
pub use ports::{
    AppImageCopier, AppStoreRepository, DesktopEntryWriter, IconStore, IntegrityChecker,
    LauncherScriptWriter, ManagedPathResolver, MetadataExtractor, SystemLauncher,
};
pub use rules::{
    has_appimage_magic, is_allowed_icon_extension, is_appimage_file, managed_binary_filename,
    push_version_history, resolve_display_name, validate_appimage_path, validate_user_name,
};
