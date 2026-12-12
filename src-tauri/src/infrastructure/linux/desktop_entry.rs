use crate::domains::apps::DesktopEntryWriter;
use std::fs;
use std::path::Path;

#[derive(Debug, Clone, Default)]
pub struct XdgDesktopEntryWriter;

impl DesktopEntryWriter for XdgDesktopEntryWriter {
    fn write_desktop_entry(
        &self,
        path: &Path,
        name: &str,
        exec: &Path,
        icon: Option<&Path>,
        startup_wm_class: Option<&str>,
    ) -> Result<(), String> {
        write_desktop_entry(path, name, exec, icon, startup_wm_class).map_err(|e| e.to_string())
    }
}

pub fn escape_desktop_value(value: &str) -> String {
    let mut out = String::with_capacity(value.len());
    for ch in value.chars() {
        match ch {
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            _ => out.push(ch),
        }
    }
    out
}

pub fn generate_desktop_entry(
    name: &str,
    exec: &Path,
    icon: Option<&Path>,
    startup_wm_class: Option<&str>,
) -> String {
    let name = escape_desktop_value(name);
    let exec = escape_desktop_value(&exec.to_string_lossy());
    let icon_line = match icon {
        Some(p) => format!("Icon={}\n", escape_desktop_value(&p.to_string_lossy())),
        None => String::new(),
    };
    let wm_class_line = match startup_wm_class {
        Some(class) if !class.trim().is_empty() => {
            format!("StartupWMClass={}\n", escape_desktop_value(class.trim()))
        }
        _ => String::new(),
    };
    format!(
        "[Desktop Entry]\nType=Application\nName={name}\nExec={exec}\n{icon_line}Terminal=false\nStartupNotify=true\n{wm_class_line}Categories=Utility;\n"
    )
}

pub fn write_desktop_entry(
    path: &Path,
    name: &str,
    exec: &Path,
    icon: Option<&Path>,
    startup_wm_class: Option<&str>,
) -> std::io::Result<()> {
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent)?;
    }
    let content = generate_desktop_entry(name, exec, icon, startup_wm_class);
    fs::write(path, content)
}

#[cfg(test)]
mod tests {
    use super::generate_desktop_entry;
    use std::path::Path;

    #[test]
    fn includes_startup_notify_and_wm_class_when_known() {
        let content = generate_desktop_entry(
            "Mi App",
            Path::new("/home/u/.config/quicklink/bin/app.sh"),
            None,
            Some("MiApp"),
        );
        assert!(content.contains("StartupNotify=true\n"));
        assert!(content.contains("StartupWMClass=MiApp\n"));
    }

    #[test]
    fn omits_wm_class_line_when_unknown_or_empty() {
        let exec = Path::new("/home/u/.config/quicklink/bin/app.sh");
        let unknown = generate_desktop_entry("Mi App", exec, None, None);
        let empty = generate_desktop_entry("Mi App", exec, None, Some("  "));
        for content in [unknown, empty] {
            assert!(content.contains("StartupNotify=true\n"));
            assert!(!content.contains("StartupWMClass="));
        }
    }
}
