use crate::domains::apps::{AppStoreRepository, StoreData, StoreLoad, CURRENT_SCHEMA_VERSION};
use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};

#[derive(Debug)]
pub enum StoreError {
    Io(std::io::Error),
    Json(serde_json::Error),
}

impl std::fmt::Display for StoreError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            StoreError::Io(e) => write!(f, "io: {e}"),
            StoreError::Json(e) => write!(f, "json: {e}"),
        }
    }
}

impl std::error::Error for StoreError {}

impl From<std::io::Error> for StoreError {
    fn from(value: std::io::Error) -> Self {
        Self::Io(value)
    }
}

impl From<serde_json::Error> for StoreError {
    fn from(value: serde_json::Error) -> Self {
        Self::Json(value)
    }
}

#[derive(Debug, Clone)]
pub struct JsonAppStore {
    config_dir: PathBuf,
}

impl JsonAppStore {
    pub fn new(config_dir: PathBuf) -> Self {
        Self { config_dir }
    }
}

impl AppStoreRepository for JsonAppStore {
    fn load(&self) -> StoreLoad {
        load(&self.config_dir)
    }

    fn save(&self, data: &StoreData) -> Result<(), String> {
        save(&self.config_dir, data).map_err(|e| e.to_string())
    }
}

pub fn store_path(config_dir: &Path) -> PathBuf {
    config_dir.join("quicklink-store.json")
}

pub fn backup_path(config_dir: &Path) -> PathBuf {
    config_dir.join("quicklink-store.json.bak")
}

pub fn load(config_dir: &Path) -> StoreLoad {
    let path = store_path(config_dir);
    let bak = backup_path(config_dir);

    match read_and_validate(&path) {
        Ok(data) => StoreLoad {
            data,
            warning: None,
        },
        Err(primary_err) => {
            if path.exists() {
                if let Ok(data) = read_and_validate(&bak) {
                    return StoreLoad {
                        data,
                        warning: Some(format!(
                            "El registro estaba dañado y se recuperó desde la copia de respaldo: {primary_err}"
                        )),
                    };
                }
                return StoreLoad {
                    data: StoreData::default(),
                    warning: Some(format!(
                        "El registro estaba dañado o es incompatible. Se inició con valores por defecto: {primary_err}"
                    )),
                };
            }
            if bak.exists() {
                if let Ok(data) = read_and_validate(&bak) {
                    return StoreLoad {
                        data,
                        warning: Some(
                            "No se encontró el registro principal; se cargó la copia de respaldo."
                                .to_string(),
                        ),
                    };
                }
                return StoreLoad {
                    data: StoreData::default(),
                    warning: Some(
                        "No se encontró un registro válido. Se inició con valores por defecto."
                            .to_string(),
                    ),
                };
            }
            StoreLoad {
                data: StoreData::default(),
                warning: None,
            }
        }
    }
}

fn read_and_validate(path: &Path) -> Result<StoreData, String> {
    let content = fs::read_to_string(path).map_err(|e| e.to_string())?;
    let data: StoreData = serde_json::from_str(&content).map_err(|e| e.to_string())?;
    if data.schema_version != CURRENT_SCHEMA_VERSION {
        return Err(format!(
            "versión de esquema desconocida: {} (esperada: {})",
            data.schema_version, CURRENT_SCHEMA_VERSION
        ));
    }
    Ok(data)
}

/// Writes store atomically (temp file + rename) and updates .bak from previous valid file.
pub fn save(config_dir: &Path, data: &StoreData) -> Result<(), StoreError> {
    fs::create_dir_all(config_dir)?;
    let path = store_path(config_dir);
    let bak = backup_path(config_dir);

    if path.exists() {
        let _ = fs::copy(&path, &bak);
    }

    let tmp = config_dir.join("quicklink-store.json.tmp");
    let json = serde_json::to_string_pretty(data)?;
    let mut file = fs::File::create(&tmp)?;
    file.write_all(json.as_bytes())?;
    file.write_all(b"\n")?;
    file.sync_all()?;
    drop(file);
    fs::rename(tmp, path)?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::domains::apps::AppEntry;
    use crate::domains::categories::add_unique_category;
    use std::fs;
    use std::time::{SystemTime, UNIX_EPOCH};

    fn temp_config_dir(name: &str) -> PathBuf {
        let nanos = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_nanos();
        let dir = std::env::temp_dir().join(format!("quicklink-test-{name}-{nanos}"));
        fs::create_dir_all(&dir).unwrap();
        dir
    }

    fn sample_data() -> StoreData {
        StoreData {
            schema_version: CURRENT_SCHEMA_VERSION,
            apps: vec![AppEntry {
                id: "app1".into(),
                name: "App Uno".into(),
                version: Some("1.0.0".into()),
                icon_path: None,
                startup_wm_class: Some("AppUno".into()),
                checksum: None,
                categorias: vec![],
                version_historial: vec![],
                appimage_path: "/home/u/Applications/app1.AppImage".into(),
                desktop_path: "/home/u/.local/share/applications/quicklink-app1.desktop".into(),
                script_path: "/home/u/.config/quicklink/bin/app1.sh".into(),
            }],
            categorias: vec![],
        }
    }

    #[test]
    fn legacy_app_without_wm_class_deserializes_with_default() {
        let content = serde_json::json!({
            "schema_version": CURRENT_SCHEMA_VERSION,
            "apps": [{
                "id": "app1",
                "name": "App Uno",
                "appimage_path": "/home/u/Applications/app1.AppImage",
                "desktop_path": "/home/u/.local/share/applications/quicklink-app1.desktop",
                "script_path": "/home/u/.config/quicklink/bin/app1.sh"
            }]
        });
        let data: StoreData = serde_json::from_value(content).unwrap();
        assert_eq!(data.apps[0].startup_wm_class, None);
    }

    #[test]
    fn atomic_write_creates_file_and_no_tmp_left() {
        let dir = temp_config_dir("atomic");
        let data = sample_data();
        save(&dir, &data).unwrap();

        let path = store_path(&dir);
        let tmp = dir.join("quicklink-store.json.tmp");
        assert!(path.exists(), "store file must exist");
        assert!(!tmp.exists(), "temp file must be removed after rename");

        let content = fs::read_to_string(&path).unwrap();
        let loaded: StoreData = serde_json::from_str(&content).unwrap();
        assert_eq!(loaded, data);
        fs::remove_dir_all(dir).ok();
    }

    #[test]
    fn save_creates_backup_from_previous_file() {
        let dir = temp_config_dir("backup");
        let first = sample_data();
        save(&dir, &first).unwrap();

        let second = StoreData::default();
        save(&dir, &second).unwrap();

        let bak = backup_path(&dir);
        assert!(bak.exists(), "backup must exist after second save");
        let bak_data: StoreData = serde_json::from_str(&fs::read_to_string(bak).unwrap()).unwrap();
        assert_eq!(bak_data, first);
        fs::remove_dir_all(dir).ok();
    }

    #[test]
    fn recovery_from_backup_when_main_corrupt() {
        let dir = temp_config_dir("recover-bak");
        let valid = sample_data();
        let bak = backup_path(&dir);
        fs::create_dir_all(&dir).unwrap();
        fs::write(&bak, serde_json::to_string_pretty(&valid).unwrap()).unwrap();
        fs::write(store_path(&dir), "{ esto no es json valido").unwrap();

        let loaded = load(&dir);
        assert_eq!(loaded.data, valid, "must recover data from backup");
        assert!(loaded.warning.is_some(), "must warn about recovery");
        let main_content = fs::read_to_string(store_path(&dir)).unwrap();
        assert!(
            main_content.contains("esto no es json"),
            "load must not overwrite corrupt file"
        );
        fs::remove_dir_all(dir).ok();
    }

    #[test]
    fn corrupt_json_without_backup_returns_defaults_and_warns() {
        let dir = temp_config_dir("corrupt");
        fs::create_dir_all(&dir).unwrap();
        fs::write(store_path(&dir), "{corrupt").unwrap();

        let loaded = load(&dir);
        assert_eq!(loaded.data, StoreData::default());
        assert!(loaded.warning.is_some(), "must warn on corrupt store");
        assert!(loaded.data.apps.is_empty(), "must not invent data");
        fs::remove_dir_all(dir).ok();
    }

    #[test]
    fn unknown_schema_version_returns_defaults_and_warns() {
        let dir = temp_config_dir("schema");
        fs::create_dir_all(&dir).unwrap();
        let content = serde_json::json!({
            "schema_version": 999,
            "apps": []
        });
        fs::write(store_path(&dir), content.to_string()).unwrap();

        let loaded = load(&dir);
        assert_eq!(loaded.data, StoreData::default());
        let warning = loaded.warning.unwrap_or_default();
        assert!(
            warning.contains("esquema")
                || warning.contains("schema")
                || warning.contains("versión")
        );
        fs::remove_dir_all(dir).ok();
    }

    #[test]
    fn missing_store_without_backup_returns_defaults_without_warning() {
        let dir = temp_config_dir("missing");
        fs::create_dir_all(&dir).unwrap();
        let loaded = load(&dir);
        assert_eq!(loaded.data, StoreData::default());
        assert!(loaded.warning.is_none());
        fs::remove_dir_all(dir).ok();
    }

    #[test]
    fn legacy_store_without_categories_deserializes_with_empty_list() {
        let content = serde_json::json!({
            "schema_version": CURRENT_SCHEMA_VERSION,
            "apps": []
        });
        let data: StoreData = serde_json::from_value(content).unwrap();
        assert!(data.categorias.is_empty());
    }

    #[test]
    fn categories_round_trip_through_save_and_load() {
        let dir = temp_config_dir("categorias");
        let mut data = sample_data();
        add_unique_category(&mut data, "Utilidad");
        save(&dir, &data).unwrap();

        let loaded = load(&dir);
        assert_eq!(loaded.data.categorias, vec!["Utilidad"]);
        assert!(loaded.warning.is_none());
        fs::remove_dir_all(dir).ok();
    }
}
