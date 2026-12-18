use std::path::{Path, PathBuf};
use tauri::{AppHandle, Manager};

use super::safe_file_name::{safe_file_name, unique_file_name};

/// Where received files are saved: a Mexboard folder in Downloads.
pub fn received_folder(app: &AppHandle) -> Result<PathBuf, String> {
    let downloads = app
        .path()
        .download_dir()
        .map_err(|_| "Mexboard couldn't find your Downloads folder.".to_string())?;
    Ok(downloads.join("Mexboard"))
}

/// A path in `folder` for a received file, under a safe name no other file has.
pub fn free_path_for(folder: &Path, name: &str) -> PathBuf {
    let name = unique_file_name(&safe_file_name(name), |candidate| {
        folder.join(candidate).exists()
    });
    folder.join(name)
}

/// Where a file is written while it downloads. Hidden, and renamed once whole.
pub fn partial_path_for(folder: &Path, transfer_id: &str, file_index: usize) -> PathBuf {
    folder.join(format!(".mexboard-{transfer_id}-{file_index}.part"))
}
