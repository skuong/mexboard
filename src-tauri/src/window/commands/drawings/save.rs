use tauri::{AppHandle, Emitter};

use super::file_changes::{remove_if_exists, write_atomically};
use super::file_name::safe_file_name;
use super::folder::{drawings_dir, thumbnail_path};

/// Saves what is on the canvas and leaves the drawing's preview as it was, so
/// the Draw window can save often without redrawing the preview each time.
#[tauri::command]
#[specta::specta]
pub fn save_drawing_content(
    app: AppHandle,
    file_name: String,
    content: String,
) -> Result<(), String> {
    let file_name = safe_file_name(&file_name)?;
    write_atomically(&drawings_dir(&app)?.join(&file_name), content.as_bytes())?;
    let _ = app.emit("drawings::changed", ());
    Ok(())
}

/// Saves a drawing. `thumbnail` is a base64-encoded PNG preview; `None`
/// (e.g. an empty canvas) removes any old preview.
#[tauri::command]
#[specta::specta]
pub fn save_drawing(
    app: AppHandle,
    file_name: String,
    content: String,
    thumbnail: Option<String>,
) -> Result<(), String> {
    let file_name = safe_file_name(&file_name)?;
    write_atomically(&drawings_dir(&app)?.join(&file_name), content.as_bytes())?;
    // The drawing is saved at this point; a preview problem must not fail the save.
    let preview_path = thumbnail_path(&app, &file_name)?;
    let preview = thumbnail.and_then(|encoded| {
        use base64::Engine;
        base64::engine::general_purpose::STANDARD
            .decode(encoded)
            .ok()
    });
    let preview_result = match preview {
        Some(bytes) => write_atomically(&preview_path, &bytes),
        None => remove_if_exists(&preview_path),
    };
    if let Err(error) = preview_result {
        log::warn!("Could not update preview for {file_name}: {error}");
    }
    let _ = app.emit("drawings::changed", ());
    Ok(())
}
