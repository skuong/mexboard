use crate::database::Database;
use tauri::State;

/// Moves a clipboard item to the top of the history.
#[tauri::command]
#[specta::specta]
pub fn bump_clipboard_item(id: u32, database: State<'_, Database>) -> Result<(), String> {
    database.move_to_top(id)?;
    Ok(())
}
