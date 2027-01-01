use crate::database::Database;
use tauri::State;

#[tauri::command]
#[specta::specta]
pub fn bump_clipboard_item(id: u32, database: State<'_, Database>) -> Result<(), String> {
    database.move_to_top(id)?;
    Ok(())
}
