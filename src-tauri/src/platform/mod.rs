// Módulo de plataforma. Selecciona la implementación según el sistema objetivo.
// Hoy solo existe Linux; cualquier código específico de sistema debe vivir aquí.

#[cfg(target_os = "linux")]
pub mod linux;

#[cfg(target_os = "linux")]
pub use linux::set_executable;

#[cfg(not(target_os = "linux"))]
pub mod fallback {
    pub fn set_executable(_path: &std::path::Path) -> std::io::Result<()> {
        Ok(())
    }
}

#[cfg(not(target_os = "linux"))]
pub use fallback::set_executable;
