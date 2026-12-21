//! Saves a presentation export (a PDF, a zip of pictures, a web page or a
//! PowerPoint file) made in the draw window to the user's download folder.

use base64::Engine;
use tauri::AppHandle;

use crate::downloads::{exports_folder, free_path_in};

/// Writes the export under a safe name no other file in the download folder
/// has, and returns the path it was saved to. `contents` is the file, base64-encoded.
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
    let folder = exports_folder(&app)?;
    let path = free_path_in(&folder, &file_name);
    std::fs::write(&path, bytes)
        .map_err(|error| format!("Mexboard couldn't save the export: {error}"))?;
    Ok(path.to_string_lossy().into_owned())
}
