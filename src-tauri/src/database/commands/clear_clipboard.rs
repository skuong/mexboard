use crate::database::Database;
use tauri::State;

/// Deletes the history, keeping the pinned clips.
#[tauri::command]
#[specta::specta]
pub fn clear_clipboard(database: State<'_, Database>) -> Result<(), String> {
    database.clear_history(false)?;
    Ok(())
}
