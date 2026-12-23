use crate::clipboard::Clipboard;
use crate::database::{self, Database};
use tauri::State;

/// One clip with its whole text, for the preview pane. The list only gets the
/// start of long texts.
#[tauri::command]
#[specta::specta]
pub fn get_clipboard_item(id: u32, database: State<'_, Database>) -> Result<Clipboard, String> {
    let item = database
        .get_clipboard_by_id(id)?
        .ok_or(database::Error::NotFound(id))?;
    Ok(Clipboard::from(item))
}
