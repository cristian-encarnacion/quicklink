use crate::platform::set_executable;
use std::fs;
use std::path::Path;

pub fn copy_appimage(src: &Path, dest: &Path) -> std::io::Result<()> {
    if let Some(parent) = dest.parent() {
        fs::create_dir_all(parent)?;
    }
    fs::copy(src, dest)?;
    set_executable(dest)?;
    Ok(())
}
