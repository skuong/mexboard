use std::path::{Path, PathBuf};

use tauri::{AppHandle, Manager, Runtime};

/// The program that desktop entries and file manager menus should start.
/// From an AppImage, that's the AppImage itself: the running binary sits in
/// a mount that changes every time Mexboard starts.
pub fn launcher_path<R: Runtime>(app: &AppHandle<R>) -> std::io::Result<PathBuf> {
    let current_exe = tauri::utils::platform::current_exe()?;
    Ok(app.env().appimage.map(PathBuf::from).unwrap_or(current_exe))
}

/// The launcher, ready to start a command that a desktop or file manager runs.
pub fn launcher_command<R: Runtime>(app: &AppHandle<R>) -> std::io::Result<String> {
    launcher_path(app).map(|path| shell_quoted(&path))
}

/// Quoted for a POSIX shell, which is how desktops and COSMIC Files split a
/// command into arguments.
fn shell_quoted(path: &Path) -> String {
    let path = path.to_string_lossy();
    let is_plain = path
        .chars()
        .all(|c| c.is_ascii_alphanumeric() || "/._-+".contains(c));
    if is_plain {
        path.into_owned()
    } else {
        format!("'{}'", path.replace('\'', r"'\''"))
    }
}

#[cfg(test)]
mod tests {
    use super::shell_quoted;
    use std::path::Path;

    #[test]
    fn leaves_a_plain_path_bare() {
        assert_eq!(
            shell_quoted(Path::new("/usr/bin/mexboard")),
            "/usr/bin/mexboard"
        );
    }

    #[test]
    fn quotes_a_path_with_spaces_and_quotes() {
        assert_eq!(
            shell_quoted(Path::new("/home/me/Bob's Apps/Mexboard.AppImage")),
            r"'/home/me/Bob'\''s Apps/Mexboard.AppImage'"
        );
    }
}
