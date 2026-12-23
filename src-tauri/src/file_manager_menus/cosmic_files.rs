//! "Send to device" in COSMIC Files' right-click menu, as one of the context
//! actions it reads from its config folder (COSMIC 1.0.10 and newer). Files
//! picks up the change while it runs. Older versions ignore the file.

use std::fs;
use std::io::ErrorKind;
use std::path::{Path, PathBuf};

use tauri::{AppHandle, Manager};

use super::cosmic_actions_list::{with_send_action, without_send_action, ActionsListError};
use crate::utils::launcher_path::launcher_path;

/// COSMIC Files' config, under the user's config folder.
const FILES_CONFIG_FOLDER: &str = "cosmic/com.system76.CosmicFiles";
/// A RON list that COSMIC Files reads but never writes.
const ACTIONS_FILE: &str = "v1/context_actions";
/// Written next to the actions file and renamed over it, so Files never
/// reads half a list.
const NEW_ACTIONS_FILE: &str = "context_actions.mexboard-new";
/// The user's list as it was before Mexboard last changed it, in Mexboard's
/// own data folder.
const BACKUP_FILE: &str = "cosmic-files-context-actions.backup";

pub fn add_send_action(app: &AppHandle) -> Result<(), String> {
    let Some(files_config) = files_config_folder(app) else {
        return Ok(());
    };
    let launcher = launcher_path(app).map_err(|error| error.to_string())?;
    let command = format!("{} send %F", shell_quoted(&launcher));
    update_actions(app, &files_config, |list| with_send_action(list, &command))
}

pub fn remove_send_action(app: &AppHandle) -> Result<(), String> {
    let Some(files_config) = files_config_folder(app) else {
        return Ok(());
    };
    update_actions(app, &files_config, without_send_action)
}

/// The folder exists once COSMIC Files has run, so there's nothing to add to
/// on other desktops.
fn files_config_folder(app: &AppHandle) -> Option<PathBuf> {
    let folder = app.path().config_dir().ok()?.join(FILES_CONFIG_FOLDER);
    folder.is_dir().then_some(folder)
}

fn update_actions(
    app: &AppHandle,
    files_config: &Path,
    change: impl FnOnce(&str) -> Result<String, ActionsListError>,
) -> Result<(), String> {
    let actions_file = files_config.join(ACTIONS_FILE);
    let current = match fs::read_to_string(&actions_file) {
        Ok(list) => list,
        Err(error) if error.kind() == ErrorKind::NotFound => String::new(),
        Err(error) => return Err(format!("Can't read {}: {error}", actions_file.display())),
    };
    let updated = change(&current).map_err(|error| error.to_string())?;
    if updated == current {
        return Ok(());
    }
    if !current.trim().is_empty() {
        back_up(app, &current)?;
    }
    let new_file = files_config.join(NEW_ACTIONS_FILE);
    let write = || -> std::io::Result<()> {
        fs::create_dir_all(actions_file.parent().unwrap_or(files_config))?;
        fs::write(&new_file, &updated)?;
        fs::rename(&new_file, &actions_file)
    };
    write().map_err(|error| format!("Can't write {}: {error}", actions_file.display()))?;
    log::info!("Updated COSMIC Files' context actions");
    Ok(())
}

fn back_up(app: &AppHandle, list: &str) -> Result<(), String> {
    let folder = app
        .path()
        .app_data_dir()
        .map_err(|error| error.to_string())?;
    fs::create_dir_all(&folder)
        .and_then(|()| fs::write(folder.join(BACKUP_FILE), list))
        .map_err(|error| format!("Can't back up COSMIC Files' context actions: {error}"))
}

/// COSMIC Files splits each step into arguments the way a POSIX shell does.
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
