use crate::platform::set_executable;
use std::fs;
use std::io::Write;
use std::path::Path;

/// Escapes a path for safe inclusion in a bash double-quoted string context.
/// Avoids interpolation by only allowing the escaped path value.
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

/// Generates a launcher script that tries normal execution first.
/// If the process exits in less than 2 seconds, retries with
/// `--appimage-extract-and-run` (typical when FUSE 2 is missing).
pub fn generate_script(appimage_path: &Path) -> String {
    let escaped = escape_for_bash_double_quotes(&appimage_path.to_string_lossy());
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
