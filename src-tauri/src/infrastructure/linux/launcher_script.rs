use super::platform::set_executable;
use crate::domains::apps::{is_appimage_file, LauncherScriptWriter};
use std::fs;
use std::io::Write;
use std::path::Path;

#[derive(Debug, Clone, Default)]
pub struct BashLauncherScriptWriter;

impl LauncherScriptWriter for BashLauncherScriptWriter {
    fn write_script(&self, script_path: &Path, appimage_path: &Path) -> Result<(), String> {
        write_script(script_path, appimage_path).map_err(|e| e.to_string())
    }
}

fn escape_for_bash_double_quotes(input: &str) -> String {
    let mut out = String::with_capacity(input.len() + 8);
    for ch in input.chars() {
        match ch {
            '\\' => out.push_str("\\\\"),
            '"' => out.push_str("\\\""),
            '$' => out.push_str("\\$"),
            '`' => out.push_str("\\`"),
            '\n' => out.push_str("\\n"),
            _ => out.push(ch),
        }
    }
    out
}

pub fn generate_script(binary_path: &Path) -> String {
    let escaped = escape_for_bash_double_quotes(&binary_path.to_string_lossy());
    if is_appimage_file(binary_path) {
        format!(
            r#"#!/usr/bin/env bash
set -u
APPIMAGE="{escaped}"
start=$(date +%s)
"$APPIMAGE" "$@"
status=$?
end=$(date +%s)
duration=$((end - start))
if [ "$duration" -lt 2 ]; then
  exec "$APPIMAGE" --appimage-extract-and-run "$@"
fi
exit "$status"
"#
        )
    } else {
        format!(
            r#"#!/usr/bin/env bash
set -u
exec "{escaped}" "$@"
"#
        )
    }
}

pub fn write_script(script_path: &Path, appimage_path: &Path) -> std::io::Result<()> {
    if let Some(parent) = script_path.parent() {
        fs::create_dir_all(parent)?;
    }
    let content = generate_script(appimage_path);
    let tmp = script_path.with_extension("sh.tmp");
    let mut file = fs::File::create(&tmp)?;
    file.write_all(content.as_bytes())?;
    file.sync_all()?;
    drop(file);

    set_executable(&tmp)?;

    fs::rename(tmp, script_path)?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::generate_script;
    use std::path::Path;

    #[test]
    fn appimage_script_keeps_fuse_fallback() {
        let script = generate_script(Path::new("/home/u/Applications/app-1.AppImage"));
        assert!(script.contains("--appimage-extract-and-run"));
    }

    #[test]
    fn executable_script_uses_direct_exec_without_appimage_flags() {
        let script = generate_script(Path::new("/home/u/Applications/app-2"));
        assert!(script.contains("exec \"/home/u/Applications/app-2\" \"$@\""));
        assert!(!script.contains("--appimage-extract-and-run"));
    }
}
