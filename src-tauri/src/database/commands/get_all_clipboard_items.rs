use crate::clipboard::{Clipboard, ClipboardsResponse};
use crate::database::Database;
use tauri::State;

#[tauri::command]
#[specta::specta]
pub fn get_all_clipboard_items(
    limit: u8,
    offset: u32,
    database: State<'_, Database>,
) -> Result<ClipboardsResponse, String> {
    let (rows, total) = database.get_all(limit, offset)?;
    Ok(ClipboardsResponse {
        items: rows
            .into_iter()
            .map(Clipboard::from)
            .map(Clipboard::shortened_for_list)
            .collect(),
        total,
    })
}
