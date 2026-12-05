use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};

pub(super) fn config_dir() -> PathBuf {
    dirs::config_dir()
        .unwrap_or_else(|| PathBuf::from("."))
        .join("quicklink")
}

pub(super) fn applications_dir() -> PathBuf {
    dirs::home_dir()
        .unwrap_or_else(|| PathBuf::from("."))
        .join("Applications")
}

pub(super) fn desktop_entries_dir() -> PathBuf {
    dirs::data_dir()
        .unwrap_or_else(|| {
            dirs::home_dir()
                .unwrap_or_else(|| PathBuf::from("."))
                .join(".local/share")
        })
        .join("applications")
}

pub(super) fn icons_dir() -> PathBuf {
    config_dir().join("icons")
}

pub(super) fn bin_dir() -> PathBuf {
    config_dir().join("bin")
}

pub(super) fn generate_id() -> String {
    let nanos = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_nanos();
    format!("app-{nanos}")
}

/// Valida que una ruta del registro esté dentro del directorio administrado.
/// Si el archivo aún no existe, hace la comprobación de forma léxica.
pub(super) fn ensure_managed_path(path_str: &str, base: &Path) -> Result<PathBuf, String> {
    std::fs::create_dir_all(base).map_err(|e| e.to_string())?;
    let base_canon = base
        .canonicalize()
        .map_err(|e| format!("No se pudo validar el directorio base: {e}"))?;
    let path = PathBuf::from(path_str);
    let candidate = if path.is_absolute() {
        path
    } else {
        base_canon.join(path)
    };
    let checked = if candidate.exists() {
        candidate
            .canonicalize()
            .map_err(|e| format!("No se pudo validar la ruta: {e}"))?
    } else {
        // Lexical containment check for non-existing targets.
        let mut out = PathBuf::new();
        for comp in candidate.components() {
            use std::path::Component;
            match comp {
                Component::Prefix(p) => out.push(p.as_os_str()),
                Component::RootDir => out.push(std::path::MAIN_SEPARATOR.to_string()),
                Component::CurDir => {}
                Component::ParentDir => {
                    out.pop();
                }
                Component::Normal(p) => out.push(p),
            }
        }
        out
    };
    if checked.starts_with(&base_canon) {
        Ok(checked)
    } else {
        Err("La ruta está fuera del directorio permitido".into())
    }
}
