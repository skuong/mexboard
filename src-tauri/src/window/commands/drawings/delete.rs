use tauri::{AppHandle, Emitter};

use super::file_changes::remove_if_exists;
use super::file_name::safe_file_name;
use super::folder::{drawings_dir, thumbnail_path};
use crate::public_decks::local_publications;
use crate::shared_decks::local_shares;

#[tauri::command]
#[specta::specta]
pub fn delete_drawing(app: AppHandle, file_name: String) -> Result<(), String> {
    let file_name = safe_file_name(&file_name)?;
    let path = drawings_dir(&app)?.join(&file_name);
    remove_if_exists(&path)?;
    if let Err(error) = remove_if_exists(&thumbnail_path(&app, &file_name)?) {
        log::warn!("Could not delete preview for {file_name}: {error}");
    }
    if let Err(error) = local_shares::forget_drawing(&app, &file_name) {
        log::warn!("Could not forget the share of {file_name}: {error}");
    }
    if let Err(error) = local_publications::forget_drawing(&app, &file_name) {
        log::warn!("Could not forget the public deck of {file_name}: {error}");
    }
    let _ = app.emit_to("draw", "drawing::deleted", file_name);
    let _ = app.emit("drawings::changed", ());
    Ok(())
}
