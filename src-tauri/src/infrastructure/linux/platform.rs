use crate::domains::apps::SystemLauncher;
use std::path::Path;
use std::process::Command;

/// Establece el bit de ejecución en un archivo (estilo chmod +x).
/// En sistemas Unix usa PermissionsExt; en otros sistemas es un no-op.
pub fn set_executable(path: &Path) -> std::io::Result<()> {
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

#[derive(Debug, Clone, Default)]
pub struct GioSystemLauncher;

impl SystemLauncher for GioSystemLauncher {
    fn launch(&self, desktop_path: &Path, script_path: &Path) -> Result<(), String> {
        match Command::new("gio").arg("launch").arg(desktop_path).spawn() {
            Ok(_) => Ok(()),
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => Command::new(script_path)
                .spawn()
                .map(|_| ())
                .map_err(|e| format!("No se pudo iniciar la aplicación: {e}")),
            Err(e) => Err(format!("No se pudo iniciar la aplicación: {e}")),
        }
    }
}
