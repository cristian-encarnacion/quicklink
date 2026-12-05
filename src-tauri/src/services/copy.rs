use crate::platform::set_executable;
use std::fs;
use std::io;
use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};

/// Ruta temporal en el mismo directorio que el destino, para que el `rename`
/// final sea atómico dentro del mismo sistema de archivos.
fn temp_path_for(dest: &Path) -> PathBuf {
    let name = dest
        .file_name()
        .and_then(|n| n.to_str())
        .unwrap_or("appimage");
    let nanos = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_nanos();
    dest.with_file_name(format!(".{name}.{nanos}.tmp"))
}

/// Copia un AppImage de forma atómica: escribe en un archivo temporal, lo
/// sincroniza a disco y solo entonces reemplaza el destino con `rename`.
///
/// Si la copia falla, el destino anterior queda intacto y el temporal se borra.
pub fn copy_appimage(src: &Path, dest: &Path) -> io::Result<()> {
    if let Some(parent) = dest.parent() {
        fs::create_dir_all(parent)?;
    }

    let tmp = temp_path_for(dest);
    let result = (|| {
        fs::copy(src, &tmp)?;
        set_executable(&tmp)?;
        // Asegura que el contenido esté en disco antes de hacer visible el archivo.
        fs::File::open(&tmp)?.sync_all()?;
        fs::rename(&tmp, dest)?;
        Ok(())
    })();

    if result.is_err() {
        let _ = fs::remove_file(&tmp);
    }
    result
}

#[cfg(test)]
mod tests {
    use super::*;

    fn temp_dir(name: &str) -> PathBuf {
        let nanos = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_nanos();
        let dir = std::env::temp_dir().join(format!("quicklink-copy-{name}-{nanos}"));
        fs::create_dir_all(&dir).unwrap();
        dir
    }

    fn has_tmp_files(dir: &Path) -> bool {
        fs::read_dir(dir)
            .unwrap()
            .flatten()
            .any(|entry| entry.file_name().to_string_lossy().ends_with(".tmp"))
    }

    #[test]
    fn copies_content_and_leaves_no_temp_file() {
        let dir = temp_dir("ok");
        let src = dir.join("source.AppImage");
        let dest = dir.join("managed.AppImage");
        fs::write(&src, b"contenido").unwrap();

        copy_appimage(&src, &dest).unwrap();

        assert_eq!(fs::read(&dest).unwrap(), b"contenido");
        assert!(!has_tmp_files(&dir), "no debe quedar ningún temporal");
        fs::remove_dir_all(dir).ok();
    }

    #[test]
    fn failed_copy_keeps_existing_destination() {
        let dir = temp_dir("fail");
        let dest = dir.join("managed.AppImage");
        fs::write(&dest, b"anterior").unwrap();

        let missing = dir.join("no-existe.AppImage");
        assert!(copy_appimage(&missing, &dest).is_err());

        assert_eq!(fs::read(&dest).unwrap(), b"anterior");
        assert!(!has_tmp_files(&dir), "debe limpiar el temporal fallido");
        fs::remove_dir_all(dir).ok();
    }

    #[test]
    fn overwrites_existing_destination() {
        let dir = temp_dir("overwrite");
        let src = dir.join("source.AppImage");
        let dest = dir.join("managed.AppImage");
        fs::write(&src, b"nuevo").unwrap();
        fs::write(&dest, b"viejo").unwrap();

        copy_appimage(&src, &dest).unwrap();

        assert_eq!(fs::read(&dest).unwrap(), b"nuevo");
        assert!(!has_tmp_files(&dir));
        fs::remove_dir_all(dir).ok();
    }
}
