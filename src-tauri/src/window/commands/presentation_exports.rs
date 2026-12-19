//! Saves a presentation export (a PDF, a zip of pictures, a web page or a
//! PowerPoint file) made in the draw window to the user's Downloads folder.

use base64::Engine;
use std::path::{Path, PathBuf};
use tauri::{AppHandle, Manager};

use crate::file_transfers::safe_file_name::{safe_file_name, unique_file_name};

/// Writes the export under a safe name no other file in Downloads has, and
/// returns the path it was saved to. `contents` is the file, base64-encoded.
#[tauri::command]
#[specta::specta]
pub fn save_presentation_export(
    app: AppHandle,
    file_name: String,
    contents: String,
) -> Result<String, String> {
    let bytes = base64::engine::general_purpose::STANDARD
        .decode(contents)
        .map_err(|_| "The export couldn't be read.".to_string())?;
    let downloads = app
        .path()
        .download_dir()
        .map_err(|_| "Mexboard couldn't find your Downloads folder.".to_string())?;
    let path = free_path_in(&downloads, &file_name);
    std::fs::write(&path, bytes)
        .map_err(|error| format!("Mexboard couldn't save the export: {error}"))?;
    Ok(path.to_string_lossy().into_owned())
}

/// A path in `folder` for `name`, made safe and numbered if the name is taken.
fn free_path_in(folder: &Path, name: &str) -> PathBuf {
    let name = unique_file_name(&safe_file_name(name), |candidate| {
        folder.join(candidate).exists()
    });
    folder.join(name)
}
