//! Where COSMIC keeps its shortcuts, and writing the user's file safely. If
//! that file stopped parsing, COSMIC would drop every custom shortcut in it.

use std::fs;
use std::io::ErrorKind;
use std::path::{Path, PathBuf};

use tauri::{AppHandle, Manager};

use super::shortcuts_file::ShortcutsFile;

const SHORTCUTS_CONFIG: &str = "cosmic/com.system76.CosmicSettings.Shortcuts/v1";
/// The shortcuts the user added, which COSMIC Settings also writes.
const CUSTOM_FILE: &str = "custom";
/// The desktop's own shortcuts, from the system or the user's own copy.
const DEFAULTS_FILE: &str = "defaults";
/// Written beside the custom file and renamed over it, so COSMIC never reads half of it.
const NEW_CUSTOM_FILE: &str = "custom.mexboard-new";
/// The custom file as it was before Mexboard last changed it, in Mexboard's data folder.
const BACKUP_FILE: &str = "cosmic-custom-shortcuts.backup";

pub fn read_custom() -> Result<ShortcutsFile, String> {
    let path = user_config_folder()?.join(CUSTOM_FILE);
    let text = read_if_present(&path)?.unwrap_or_default();
    ShortcutsFile::parse(&text).map_err(|error| {
        format!(
            "COSMIC's custom shortcuts can't be read ({error}), so Mexboard left them as they are"
        )
    })
}

/// The user's copy wins over the system's, as in COSMIC itself.
pub fn read_defaults() -> ShortcutsFile {
    let user_copy = user_config_folder()
        .ok()
        .map(|folder| folder.join(DEFAULTS_FILE));
    let system_copies =
        data_folders().map(|folder| folder.join(SHORTCUTS_CONFIG).join(DEFAULTS_FILE));
    user_copy
        .into_iter()
        .chain(system_copies)
        .find_map(|path| read_if_present(&path).ok().flatten())
        .and_then(|text| ShortcutsFile::parse(&text).ok())
        .unwrap_or_else(|| ShortcutsFile::parse("").expect("an empty file parses"))
}

pub fn write_custom(app: &AppHandle, file: &ShortcutsFile) -> Result<(), String> {
    let folder = user_config_folder()?;
    let custom = folder.join(CUSTOM_FILE);
    let previous = read_if_present(&custom)?;
    let updated = file.to_ron();
    if previous.as_deref() == Some(updated.as_str()) {
        return Ok(());
    }
    ShortcutsFile::parse(&updated)?;
    if let Some(previous) = previous.filter(|text| !text.trim().is_empty()) {
        back_up(app, &previous)?;
    }
    let new_file = folder.join(NEW_CUSTOM_FILE);
    fs::create_dir_all(&folder)
        .and_then(|()| fs::write(&new_file, &updated))
        .and_then(|()| fs::rename(&new_file, &custom))
        .map_err(|error| format!("Can't write {}: {error}", custom.display()))?;
    log::info!("Updated COSMIC's custom shortcuts");
    Ok(())
}

fn user_config_folder() -> Result<PathBuf, String> {
    dirs::config_dir()
        .map(|folder| folder.join(SHORTCUTS_CONFIG))
        .ok_or_else(|| "Your config folder can't be found".to_string())
}

fn data_folders() -> impl Iterator<Item = PathBuf> {
    let folders = std::env::var("XDG_DATA_DIRS")
        .ok()
        .filter(|folders| !folders.is_empty())
        .unwrap_or_else(|| "/usr/local/share:/usr/share".into());
    folders
        .split(':')
        .map(PathBuf::from)
        .collect::<Vec<_>>()
        .into_iter()
}

fn read_if_present(path: &Path) -> Result<Option<String>, String> {
    match fs::read_to_string(path) {
        Ok(text) => Ok(Some(text)),
        Err(error) if error.kind() == ErrorKind::NotFound => Ok(None),
        Err(error) => Err(format!("Can't read {}: {error}", path.display())),
    }
}

fn back_up(app: &AppHandle, text: &str) -> Result<(), String> {
    let folder = app
        .path()
        .app_data_dir()
        .map_err(|error| error.to_string())?;
    fs::create_dir_all(&folder)
        .and_then(|()| fs::write(folder.join(BACKUP_FILE), text))
        .map_err(|error| format!("Can't back up COSMIC's custom shortcuts: {error}"))
}
