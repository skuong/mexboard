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

fn is_same_file_in_other_casing(from: &str, to: &str) -> bool {
    let ignores_case = cfg!(not(target_os = "linux"));
    ignores_case && from.eq_ignore_ascii_case(to)
}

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
    if to_path.exists() && !is_same_file_in_other_casing(&from, &to) {
        return Err(format!("A drawing named \"{to}\" already exists"));
    }
    std::fs::rename(&from_path, &to_path).map_err(|error| error.to_string())?;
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

#[cfg(test)]
mod tests {
    use super::is_same_file_in_other_casing;

    #[test]
    fn a_new_casing_is_the_same_file_where_names_ignore_case() {
        let names_ignore_case = cfg!(not(target_os = "linux"));
        assert_eq!(
            is_same_file_in_other_casing("notes.excalidraw", "Notes.excalidraw"),
            names_ignore_case
        );
        assert!(!is_same_file_in_other_casing(
            "notes.excalidraw",
            "plan.excalidraw"
        ));
    }
}
