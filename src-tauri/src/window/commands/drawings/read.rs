use serde::Serialize;
use tauri::AppHandle;

use super::file_name::{has_drawing_extension, safe_file_name};
use super::folder::drawings_dir;

#[derive(Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct DrawingFile {
    pub file_name: String,
    pub modified_at: String,
}

#[tauri::command]
#[specta::specta]
pub fn list_drawings(app: AppHandle) -> Result<Vec<DrawingFile>, String> {
    let dir = drawings_dir(&app)?;
    let mut drawings = std::fs::read_dir(dir)
        .map_err(|error| error.to_string())?
        .filter_map(Result::ok)
        .filter_map(|entry| {
            let path = entry.path();
            if !has_drawing_extension(&path) {
                return None;
            }
            let metadata = entry.metadata().ok()?;
            if !metadata.is_file() {
                return None;
            }
            let modified_at = metadata
                .modified()
                .ok()
                .map(chrono::DateTime::<chrono::Utc>::from)
                .map(|date| date.to_rfc3339())?;
            Some(DrawingFile {
                file_name: path.file_name()?.to_string_lossy().into_owned(),
                modified_at,
            })
        })
        .collect::<Vec<_>>();
    drawings.sort_by(|a, b| b.modified_at.cmp(&a.modified_at));
    Ok(drawings)
}

#[tauri::command]
#[specta::specta]
pub fn read_drawing(app: AppHandle, file_name: String) -> Result<String, String> {
    let file_name = safe_file_name(&file_name)?;
    std::fs::read_to_string(drawings_dir(&app)?.join(file_name)).map_err(|error| error.to_string())
}

#[tauri::command]
#[specta::specta]
pub fn drawing_exists(app: AppHandle, file_name: String) -> Result<bool, String> {
    let file_name = safe_file_name(&file_name)?;
    Ok(drawings_dir(&app)?.join(file_name).is_file())
}
