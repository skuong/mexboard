use crate::database::Database;
use tauri::State;

#[tauri::command]
#[specta::specta]
pub fn delete_clipboard_item(id: u32, database: State<'_, Database>) -> Result<(), String> {
    Ok(database.delete(id)?)
}
