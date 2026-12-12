use std::path::Path;

const WINDOWS_RESERVED: &[&str] = &[
    "CON", "PRN", "AUX", "NUL", "COM1", "COM2", "COM3", "COM4", "COM5", "COM6", "COM7", "COM8",
    "COM9", "LPT1", "LPT2", "LPT3", "LPT4", "LPT5", "LPT6", "LPT7", "LPT8", "LPT9",
];

pub fn is_allowed_icon_extension(ext: &str) -> bool {
    matches!(
        ext.to_ascii_lowercase().as_str(),
        "png" | "svg" | "svgz" | "xpm" | "jpg" | "jpeg" | "webp" | "ico" | "bmp"
    )
}

pub fn validate_user_name(name: &str) -> Result<(), String> {
    let trimmed = name.trim();
    if trimmed.is_empty() {
        return Err("El nombre no puede estar vacío".into());
    }
    if trimmed.ends_with(' ') || trimmed.ends_with('.') {
        return Err("El nombre no puede terminar con espacio o punto".into());
    }
    let forbidden = ['<', '>', ':', '"', '/', '\\', '|', '?', '*'];
    if trimmed
        .chars()
        .any(|c| forbidden.contains(&c) || c.is_control())
    {
        return Err("El nombre contiene caracteres no permitidos".into());
    }
    let upper = trimmed.to_ascii_uppercase();
    let base = upper.split('.').next().unwrap_or("");
    if WINDOWS_RESERVED.contains(&base) {
        return Err("El nombre usa una palabra reservada del sistema".into());
    }
    Ok(())
}

pub fn has_appimage_magic(path: &Path) -> bool {
    use std::io::{Read, Seek, SeekFrom};

    let Ok(mut file) = std::fs::File::open(path) else {
        return false;
    };
    let mut header = [0u8; 16];
    let Ok(n) = file.read(&mut header) else {
        return false;
    };
    if n >= 11 && &header[0..4] == b"\x7fELF" && (&header[8..11] == b"AI\x02" || &header[8..11] == b"AI\x01") {
        return true;
    }

    let ext = path
        .extension()
        .and_then(|e| e.to_str())
        .unwrap_or("")
        .to_ascii_lowercase();
    if ext == "appimage" && file.seek(SeekFrom::Start(0x8001)).is_ok() {
        let mut iso = [0u8; 5];
        if file.read_exact(&mut iso).is_ok() && &iso == b"CD001" {
            return true;
        }
    }

    false
}

pub fn is_appimage_file(path: &Path) -> bool {
    let ext = path
        .extension()
        .and_then(|e| e.to_str())
        .unwrap_or("")
        .to_ascii_lowercase();
    ext == "appimage" || has_appimage_magic(path)
}

pub fn managed_binary_filename(id: &str, source: &Path) -> String {
    if is_appimage_file(source) {
        return format!("{id}.AppImage");
    }
    if let Some(ext) = source.extension().and_then(|e| e.to_str()) {
        if !ext.is_empty() && ext.len() <= 12 && ext.chars().all(|c| c.is_ascii_alphanumeric()) {
            return format!("{id}.{ext}");
        }
    }
    id.to_string()
}

fn has_executable_header(path: &Path) -> bool {
    use std::io::Read;

    let Ok(mut file) = std::fs::File::open(path) else {
        return false;
    };
    let mut header = [0u8; 4];
    let Ok(n) = file.read(&mut header) else {
        return false;
    };
    (n >= 4 && &header == b"\x7fELF") || (n >= 2 && &header[0..2] == b"#!")
}

fn has_unix_executable_bit(path: &Path) -> bool {
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        if let Ok(meta) = std::fs::metadata(path) {
            return meta.permissions().mode() & 0o111 != 0;
        }
        false
    }
    #[cfg(not(unix))]
    {
        let _ = path;
        false
    }
}

pub fn validate_appimage_path(source: &Path) -> Result<(), String> {
    if !source.exists() {
        return Err("El archivo seleccionado no existe".into());
    }
    if !source.is_file() {
        return Err("La ruta seleccionada no es un archivo válido".into());
    }
    let meta = std::fs::metadata(source).map_err(|e| e.to_string())?;
    if meta.len() == 0 {
        return Err("El archivo seleccionado está vacío".into());
    }

    let ext = source
        .extension()
        .and_then(|e| e.to_str())
        .unwrap_or("")
        .to_ascii_lowercase();
    let allowed_ext = matches!(ext.as_str(), "appimage" | "bin" | "run" | "sh");

    if allowed_ext || has_executable_header(source) || has_unix_executable_bit(source) {
        return Ok(());
    }

    Err("Solo se permiten archivos .AppImage o ejecutables de Linux válidos".into())
}

pub fn resolve_display_name(extracted_name: &str, source: &Path) -> String {
    if extracted_name.trim().is_empty() {
        source
            .file_stem()
            .or_else(|| source.file_name())
            .and_then(|s| s.to_str())
            .unwrap_or("Aplicación")
            .to_string()
    } else {
        extracted_name.to_string()
    }
}

pub fn push_version_history(history: &mut Vec<String>, previous_version: &Option<String>) {
    if let Some(version) = previous_version {
        if !history.contains(version) {
            history.push(version.clone());
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::time::{SystemTime, UNIX_EPOCH};

    fn temp_dir(name: &str) -> std::path::PathBuf {
        let nanos = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_nanos();
        let dir = std::env::temp_dir().join(format!("quicklink-rules-{name}-{nanos}"));
        std::fs::create_dir_all(&dir).unwrap();
        dir
    }

    #[test]
    fn accepts_normal_names() {
        assert!(validate_user_name("Firefox").is_ok());
        assert!(validate_user_name("  Editor de Texto  ").is_ok());
    }

    #[test]
    fn rejects_empty_and_unsafe_names() {
        assert!(validate_user_name("   ").is_err());
        assert!(validate_user_name("nombre.").is_err());
        assert!(validate_user_name("a/b").is_err());
        assert!(validate_user_name("CON").is_err());
    }

    #[test]
    fn icon_extensions_are_case_insensitive() {
        assert!(is_allowed_icon_extension("PNG"));
        assert!(is_allowed_icon_extension("svg"));
        assert!(!is_allowed_icon_extension("exe"));
    }

    #[test]
    fn push_version_history_avoids_duplicates() {
        let mut history = vec!["1.0.0".to_string()];
        push_version_history(&mut history, &Some("1.0.0".to_string()));
        push_version_history(&mut history, &Some("1.1.0".to_string()));
        push_version_history(&mut history, &None);
        assert_eq!(history, vec!["1.0.0", "1.1.0"]);
    }

    #[test]
    fn validates_appimage_elf_and_rejects_plain_text() {
        let dir = temp_dir("validate");
        let elf_file = dir.join("my-executable");
        std::fs::write(&elf_file, b"\x7fELF\x02\x01\x01\x00\x00\x00\x00\x00").unwrap();
        assert!(validate_appimage_path(&elf_file).is_ok());
        assert!(!has_appimage_magic(&elf_file));
        assert_eq!(managed_binary_filename("app-1", &elf_file), "app-1");

        let appimage_elf = dir.join("portable");
        std::fs::write(&appimage_elf, b"\x7fELF\x02\x01\x01\x00AI\x02\x00").unwrap();
        assert!(validate_appimage_path(&appimage_elf).is_ok());
        assert!(has_appimage_magic(&appimage_elf));
        assert_eq!(managed_binary_filename("app-2", &appimage_elf), "app-2.AppImage");

        let text_file = dir.join("readme.txt");
        std::fs::write(&text_file, b"solo texto").unwrap();
        assert!(validate_appimage_path(&text_file).is_err());

        std::fs::remove_dir_all(dir).ok();
    }
}

