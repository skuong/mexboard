//! Registers Mexboard as the handler of its deep link scheme.
//!
//! Replaces the deep-link plugin's `register_all`, which always quotes the
//! path in `Exec`. `xdg-open` keeps those quotes on desktops it doesn't know,
//! such as COSMIC, and then opens the link in the browser.

use std::{fs, path::PathBuf, process::Command};

use tauri::{AppHandle, Manager};

pub fn register(app: &AppHandle, scheme: &str) -> Result<(), Box<dyn std::error::Error>> {
    let current_exe = tauri::utils::platform::current_exe()?;
    // Same name as the plugin's, to replace the file it wrote.
    let file_name = format!(
        "{}-handler.desktop",
        current_exe
            .file_name()
            .unwrap_or_default()
            .to_string_lossy()
    );
    let exe = app.env().appimage.map(PathBuf::from).unwrap_or(current_exe);

    let name = app
        .config()
        .product_name
        .clone()
        .unwrap_or_else(|| "Mexboard".to_string());
    let mime_type = format!("x-scheme-handler/{scheme}");
    let entry = desktop_entry(&name, &exec_argument(&exe.to_string_lossy()), &mime_type);

    let dir = app.path().data_dir()?.join("applications");
    let path = dir.join(&file_name);
    if fs::read_to_string(&path).is_ok_and(|current| current == entry) {
        return Ok(());
    }

    fs::create_dir_all(&dir)?;
    fs::write(&path, entry)?;
    log::info!("Wrote deep link handler {}", path.display());

    if let Err(error) = Command::new("update-desktop-database").arg(&dir).status() {
        log::warn!("Failed to run update-desktop-database: {error}");
    }
    Command::new("xdg-mime")
        .args(["default", &file_name, &mime_type])
        .status()?;

    Ok(())
}

fn desktop_entry(name: &str, exec: &str, mime_type: &str) -> String {
    format!(
        "[Desktop Entry]\n\
         Type=Application\n\
         Name={name}\n\
         Terminal=false\n\
         NoDisplay=true\n\
         MimeType={mime_type};\n\
         Exec={exec} %u\n"
    )
}

const RESERVED_EXEC_CHARS: &[char] = &[
    ' ', '\t', '\n', '"', '\'', '\\', '>', '<', '~', '|', '&', ';', '$', '*', '?', '#', '(', ')',
    '`',
];

/// Quotes the path only when the desktop entry spec requires it.
fn exec_argument(path: &str) -> String {
    let path = path.replace('%', "%%");
    if !path.contains(RESERVED_EXEC_CHARS) {
        return path;
    }

    let mut quoted = String::from('"');
    for c in path.chars() {
        if matches!(c, '"' | '`' | '$' | '\\') {
            quoted.push('\\');
        }
        quoted.push(c);
    }
    quoted.push('"');

    escape_string_value(&quoted)
}

fn escape_string_value(value: &str) -> String {
    value
        .replace('\\', "\\\\")
        .replace('\n', "\\n")
        .replace('\t', "\\t")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn leaves_a_plain_path_bare() {
        assert_eq!(exec_argument("/usr/bin/mexboard"), "/usr/bin/mexboard");
    }

    #[test]
    fn quotes_a_path_with_spaces() {
        assert_eq!(
            exec_argument("/home/me/My Apps/Mexboard.AppImage"),
            "\"/home/me/My Apps/Mexboard.AppImage\""
        );
    }

    #[test]
    fn escapes_reserved_characters_inside_quotes() {
        assert_eq!(exec_argument("/a b/$x"), "\"/a b/\\\\$x\"");
        assert_eq!(exec_argument("/a\\b"), "\"/a\\\\\\\\b\"");
    }

    #[test]
    fn doubles_percent_signs() {
        assert_eq!(exec_argument("/opt/100%/mexboard"), "/opt/100%%/mexboard");
    }

    #[test]
    fn writes_the_url_field_code() {
        let entry = desktop_entry("Mexboard", "/usr/bin/mexboard", "x-scheme-handler/mexboard");
        assert!(entry.contains("\nExec=/usr/bin/mexboard %u\n"));
        assert!(entry.contains("\nMimeType=x-scheme-handler/mexboard;\n"));
    }
}
