use serde::Serialize;
use tauri::{AppHandle, Emitter};

use super::file_name::safe_file_name;
use super::folder::{drawings_dir, thumbnail_path};
use crate::public_decks::local_publications;
use crate::shared_decks::local_shares;

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DrawingRenamed {
    pub from: String,
    pub to: String,
}

/// Renames a drawing and returns its new file name. Fails if another drawing
/// already uses the new name.
#[tauri::command]
#[specta::specta]
pub fn rename_drawing(
    app: AppHandle,
    file_name: String,
    new_name: String,
) -> Result<String, String> {
    let from = safe_file_name(&file_name)?;
    let to = safe_file_name(&new_name)?;
    if from == to {
        return Ok(to);
    }
    let dir = drawings_dir(&app)?;
    let from_path = dir.join(&from);
    let to_path = dir.join(&to);
    if !from_path.is_file() {
        return Err(format!("\"{from}\" no longer exists"));
    }
    // A case-only rename on a case-insensitive filesystem sees the source as
    // the "existing" target; that's the same file, so let it through.
    let case_only = from.eq_ignore_ascii_case(&to);
    if to_path.exists() && !(case_only && cfg!(not(target_os = "linux"))) {
        return Err(format!("A drawing named \"{to}\" already exists"));
    }
    std::fs::rename(&from_path, &to_path).map_err(|error| error.to_string())?;
    // Move the preview too; a missing one is fine.
    let from_preview = thumbnail_path(&app, &from)?;
    if from_preview.is_file() {
        if let Err(error) = std::fs::rename(&from_preview, thumbnail_path(&app, &to)?) {
            log::warn!("Could not rename preview for {from}: {error}");
        }
    }
    if let Err(error) = local_shares::rename_drawing(&app, &from, &to) {
        log::warn!("Could not move the share of {from}: {error}");
    }
    if let Err(error) = local_publications::rename_drawing(&app, &from, &to) {
        log::warn!("Could not move the public deck of {from}: {error}");
    }
    let _ = app.emit_to(
        "draw",
        "drawing::renamed",
        DrawingRenamed {
            from,
            to: to.clone(),
        },
    );
    let _ = app.emit("drawings::changed", ());
    Ok(to)
}
