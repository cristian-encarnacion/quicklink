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

#[cfg(test)]
mod tests {
    use super::{is_allowed_icon_extension, validate_user_name};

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
}
