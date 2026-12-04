use std::collections::HashMap;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;
use std::time::{SystemTime, UNIX_EPOCH};

#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct AppMetadata {
    pub name: String,
    pub version: Option<String>,
    pub icon_file: Option<PathBuf>, // extracted temp file path
    pub startup_wm_class: Option<String>,
}

fn temp_dir(prefix: &str) -> PathBuf {
    let nanos = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_nanos();
    std::env::temp_dir().join(format!("quicklink-{prefix}-{nanos}"))
}

pub fn extract_metadata(appimage_path: &Path) -> AppMetadata {
    let fallback_name = appimage_path
        .file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("Aplicación")
        .to_string();

    let work = temp_dir("meta");
    if fs::create_dir_all(&work).is_err() {
        return AppMetadata {
            name: fallback_name,
            version: None,
            icon_file: None,
            startup_wm_class: None,
        };
    }

    // Best-effort extraction into temp dir. --appimage-extract may extract a lot;
    // but it's the most compatible way. We try to limit by running in temp cwd.
    let _ = Command::new(appimage_path)
        .arg("--appimage-extract")
        .current_dir(&work)
        .output();

    let root = work.join("squashfs-root");
    let result = if root.exists() {
        parse_from_squashfs_root(&root, &fallback_name)
    } else {
        AppMetadata {
            name: fallback_name.clone(),
            version: None,
            icon_file: None,
            startup_wm_class: None,
        }
    };

    // Keep icon file by moving it out if found; cleanup rest.
    let final_result = if let Some(icon) = &result.icon_file {
        let ext = icon.extension().and_then(|e| e.to_str()).unwrap_or("png");
        let kept = temp_dir("icon").with_extension(ext);
        match fs::copy(icon, &kept) {
            Ok(_) => AppMetadata {
                icon_file: Some(kept),
                ..result
            },
            Err(_) => AppMetadata {
                icon_file: None,
                ..result
            },
        }
    } else {
        result
    };

    let _ = fs::remove_dir_all(&work);
    final_result
}

pub fn metadata_from_desktop_content(
    content: Option<&str>,
    fallback_name: &str,
) -> (String, Option<String>, Option<String>, Option<String>) {
    let mut name = fallback_name.to_string();
    let mut version = None;
    let mut icon_name = None;
    let mut startup_wm_class = None;
    if let Some(content) = content {
        let entries = parse_desktop_entries(content);
        if let Some(n) = entries.get("Name").filter(|v| !v.trim().is_empty()) {
            name = n.trim().to_string();
        }
        if let Some(v) = entries
            .get("X-AppImage-Version")
            .or_else(|| entries.get("Version"))
        {
            let v = v.trim();
            if !v.is_empty() {
                version = Some(v.to_string());
            }
        }
        if let Some(i) = entries.get("Icon") {
            let i = i.trim();
            if !i.is_empty() {
                icon_name = Some(i.to_string());
            }
        }
        if let Some(w) = entries.get("StartupWMClass") {
            let w = w.trim();
            if !w.is_empty() {
                startup_wm_class = Some(w.to_string());
            }
        }
    }
    (name, version, icon_name, startup_wm_class)
}

fn parse_from_squashfs_root(root: &Path, fallback_name: &str) -> AppMetadata {
    let desktop = find_desktop_file(root);
    let content = desktop.and_then(|p| fs::read_to_string(p).ok());
    let (name, version, icon_name, startup_wm_class) =
        metadata_from_desktop_content(content.as_deref(), fallback_name);
    let icon_file = resolve_icon(root, icon_name.as_deref());
    AppMetadata {
        name,
        version,
        icon_file,
        startup_wm_class,
    }
}

#[cfg(test)]
mod tests {
    use super::metadata_from_desktop_content;

    #[test]
    fn incomplete_metadata_without_icon_and_version_uses_fallbacks() {
        let content = "[Desktop Entry]\nType=Application\nName=Mi App\n";
        let (name, version, icon, wm_class) =
            metadata_from_desktop_content(Some(content), "Fallback");
        assert_eq!(name, "Mi App");
        assert_eq!(version, None);
        assert_eq!(icon, None);
        assert_eq!(wm_class, None);
    }

    #[test]
    fn missing_desktop_content_uses_fallback_name() {
        let (name, version, icon, wm_class) = metadata_from_desktop_content(None, "Archivo");
        assert_eq!(name, "Archivo");
        assert_eq!(version, None);
        assert_eq!(icon, None);
        assert_eq!(wm_class, None);
    }

    #[test]
    fn startup_wm_class_is_extracted_from_desktop_content() {
        let content = "[Desktop Entry]\nName=Mi App\nStartupWMClass=MiApp\n";
        let (_, _, _, wm_class) = metadata_from_desktop_content(Some(content), "Fallback");
        assert_eq!(wm_class.as_deref(), Some("MiApp"));
    }
}

fn find_desktop_file(root: &Path) -> Option<PathBuf> {
    let entries = fs::read_dir(root).ok()?;
    for entry in entries.flatten() {
        let path = entry.path();
        if path.extension().and_then(|e| e.to_str()) == Some("desktop") {
            return Some(path);
        }
    }
    None
}

fn parse_desktop_entries(content: &str) -> HashMap<String, String> {
    let mut map = HashMap::new();
    let mut in_desktop_entry = false;
    for line in content.lines() {
        let line = line.trim();
        if line.starts_with('[') {
            in_desktop_entry = line == "[Desktop Entry]";
            continue;
        }
        if !in_desktop_entry || line.is_empty() || line.starts_with('#') {
            continue;
        }
        if let Some((k, v)) = line.split_once('=') {
            // Keep first/non-localized simple key if duplicate forms appear; prefer exact key.
            let key = k.trim().to_string();
            if !key.contains('[') {
                map.entry(key).or_insert_with(|| v.trim().to_string());
            }
        }
    }
    map
}

fn resolve_icon(root: &Path, icon_name: Option<&str>) -> Option<PathBuf> {
    // 1) .DirIcon
    let dir_icon = root.join(".DirIcon");
    if dir_icon.exists() {
        if let Ok(real) = dir_icon.canonicalize() {
            if real.is_file() {
                return Some(real);
            }
        } else if dir_icon.is_file() {
            return Some(dir_icon);
        }
    }
    // 2) Named icon file in root
    if let Some(name) = icon_name {
        let p = Path::new(name);
        if p.extension().is_some() {
            let candidate = root.join(p.file_name().unwrap_or_default());
            if candidate.is_file() {
                return Some(candidate);
            }
        } else {
            for ext in [
                "png", "svg", "svgz", "xpm", "jpg", "jpeg", "webp", "ico", "bmp",
            ] {
                let candidate = root.join(format!("{name}.{ext}"));
                if candidate.is_file() {
                    return Some(candidate);
                }
            }
        }
    }
    None
}
