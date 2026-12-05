use serde::{Deserialize, Serialize};

pub const CURRENT_SCHEMA_VERSION: u32 = 1;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct AppEntry {
    pub id: String,
    pub name: String,
    #[serde(default)]
    pub version: Option<String>,
    #[serde(default)]
    pub icon_path: Option<String>,
    #[serde(default)]
    pub startup_wm_class: Option<String>,
    #[serde(default)]
    pub checksum: Option<String>,
    #[serde(default)]
    pub categorias: Vec<String>,
    #[serde(default)]
    pub version_historial: Vec<String>,
    pub appimage_path: String,
    pub desktop_path: String,
    pub script_path: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct StoreData {
    pub schema_version: u32,
    #[serde(default)]
    pub apps: Vec<AppEntry>,
    /// Categorías creadas por el usuario que aún no están asignadas a ninguna app.
    #[serde(default)]
    pub categorias: Vec<String>,
}

impl Default for StoreData {
    fn default() -> Self {
        Self {
            schema_version: CURRENT_SCHEMA_VERSION,
            apps: Vec::new(),
            categorias: Vec::new(),
        }
    }
}
