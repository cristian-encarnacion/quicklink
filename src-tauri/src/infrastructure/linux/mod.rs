pub mod copy;
pub mod desktop_entry;
pub mod icons;
pub mod integrity;
pub mod launcher_script;
pub mod metadata;
pub mod platform;

pub use copy::AtomicAppImageCopier;
pub use desktop_entry::XdgDesktopEntryWriter;
pub use icons::ManagedIconStore;
pub use integrity::Sha256IntegrityChecker;
pub use launcher_script::BashLauncherScriptWriter;
pub use metadata::SquashfsMetadataExtractor;
pub use platform::GioSystemLauncher;
