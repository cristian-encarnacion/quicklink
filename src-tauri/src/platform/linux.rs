// Capa específica de plataforma para QuickLink.
// Hoy solo existe la implementación de Linux, pero el resto del código llama
// a través de esta interfaz común y nunca pregunta en qué sistema corre.

/// Establece el bit de ejecución en un archivo (estilo chmod +x).
/// En sistemas Unix usa PermissionsExt; en otros sistemas es un no-op.
pub fn set_executable(path: &std::path::Path) -> std::io::Result<()> {
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        let mut perms = std::fs::metadata(path)?.permissions();
        perms.set_mode(perms.mode() | 0o111);
        std::fs::set_permissions(path, perms)?;
    }
    #[cfg(not(unix))]
    {
        let _ = path;
    }
    Ok(())
}
