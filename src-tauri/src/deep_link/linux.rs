use std::{fs, path::Path, process::Command};

use tauri::{AppHandle, Manager};

use crate::utils::launcher_path::launcher_path;

pub fn register(app: &AppHandle, scheme: &str) -> Result<(), Box<dyn std::error::Error>> {
    let current_exe = tauri::utils::platform::current_exe()?;
    let file_name = file_name_of_the_plugins_handler(&current_exe);
    let exe = launcher_path(app)?;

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

fn file_name_of_the_plugins_handler(current_exe: &Path) -> String {
    let program = current_exe.file_name().unwrap_or_default();
    format!("{}-handler.desktop", program.to_string_lossy())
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
    fn replaces_the_handler_that_the_plugin_wrote() {
        let program = Path::new("/usr/bin/mexboard");
        assert_eq!(
            file_name_of_the_plugins_handler(program),
            "mexboard-handler.desktop"
        );
    }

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
