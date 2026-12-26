//! Where downloads go: files from the user's devices and presentation
//! exports. Until the user picks a folder in Settings, files go in a Mexboard
//! folder inside Downloads and exports go in Downloads itself.

use std::path::{Path, PathBuf};
use tauri::{AppHandle, Manager};
use tauri_plugin_store::StoreExt;

use crate::file_transfers::safe_file_name::{safe_file_name, unique_file_name};
use crate::settings;

/// The field in the settings file. Only Rust reads and writes it.
const STORE_KEY: &str = "downloadFolder";

/// The folder the user picked in Settings, if they picked one.
pub fn chosen_folder(app: &AppHandle) -> Option<PathBuf> {
    let store = app.store(settings::file_name()).ok()?;
    let saved = PathBuf::from(store.get(STORE_KEY)?.as_str()?);
    saved.is_absolute().then_some(saved)
}

pub fn choose_folder(app: &AppHandle, folder: &Path) -> Result<(), String> {
    if !can_save_in(folder) {
        return Err(format!(
            "Mexboard can't save files in {}. Choose a folder you can write to.",
            folder.display()
        ));
    }
    save_chosen_folder(app, Some(folder))
}

/// Goes back to saving in the Downloads folder.
pub fn forget_chosen_folder(app: &AppHandle) -> Result<(), String> {
    save_chosen_folder(app, None)
}

/// Writes and removes an empty file, since a folder's permissions alone don't
/// tell whether this user can save in it.
fn can_save_in(folder: &Path) -> bool {
    let probe = folder.join(format!(".mexboard-write-check-{}", std::process::id()));
    let wrote = std::fs::write(&probe, b"").is_ok();
    let _ = std::fs::remove_file(&probe);
    wrote
}

fn save_chosen_folder(app: &AppHandle, folder: Option<&Path>) -> Result<(), String> {
    let store = app
        .store(settings::file_name())
        .map_err(|error| format!("Mexboard couldn't open its settings: {error}"))?;
    match folder {
        Some(folder) => store.set(STORE_KEY, folder.to_string_lossy().into_owned()),
        None => {
            store.delete(STORE_KEY);
        }
    }
    store
        .save()
        .map_err(|error| format!("Mexboard couldn't save its settings: {error}"))
}

/// The system's Downloads folder.
pub fn downloads_folder(app: &AppHandle) -> Result<PathBuf, String> {
    app.path()
        .download_dir()
        .map_err(|_| "Mexboard couldn't find your Downloads folder.".to_string())
}

/// Where files sent from the user's other devices are saved.
pub fn received_files_folder(app: &AppHandle) -> Result<PathBuf, String> {
    match chosen_folder(app) {
        Some(folder) => still_there(folder),
        None => Ok(downloads_folder(app)?.join("Mexboard")),
    }
}

/// Where presentation exports are saved.
pub fn exports_folder(app: &AppHandle) -> Result<PathBuf, String> {
    match chosen_folder(app) {
        Some(folder) => still_there(folder),
        None => downloads_folder(app),
    }
}

/// The chosen folder, unless it was deleted or is on a drive that's gone.
/// Saving somewhere else instead would leave the user looking in the wrong place.
fn still_there(folder: PathBuf) -> Result<PathBuf, String> {
    if folder.is_dir() {
        Ok(folder)
    } else {
        Err(format!(
            "Your download folder {} isn't there anymore. Choose another in Settings > General.",
            folder.display()
        ))
    }
}

/// A path in `folder` for `name`, made safe and numbered if the name is taken.
pub fn free_path_in(folder: &Path, name: &str) -> PathBuf {
    let name = unique_file_name(&safe_file_name(name), |candidate| {
        folder.join(candidate).exists()
    });
    folder.join(name)
}
