use serde::{Deserialize, Serialize};
use std::path::PathBuf;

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

#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct AppMetadata {
    pub name: String,
    pub version: Option<String>,
    pub icon_file: Option<PathBuf>,
    pub startup_wm_class: Option<String>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum IconAction {
    Keep,
    Reset,
    Set(PathBuf),
}

impl IconAction {
    pub fn parse(action: &str, source_path: Option<String>) -> Result<Self, String> {
        match action {
            "keep" => Ok(Self::Keep),
            "reset" => Ok(Self::Reset),
            "set" => {
                let src = source_path.ok_or_else(|| "No se seleccionó un ícono".to_string())?;
                Ok(Self::Set(PathBuf::from(src)))
            }
            _ => Err("Acción de ícono no válida".into()),
        }
    }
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

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct StoreLoad {
    pub data: StoreData,
    pub warning: Option<String>,
}

#[derive(Debug, Clone, Serialize, PartialEq, Eq)]
pub struct StoreStatus {
    pub warning: Option<String>,
}
