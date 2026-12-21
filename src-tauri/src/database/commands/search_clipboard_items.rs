use crate::clipboard::{Clipboard, ClipboardsResponse};
use crate::database::Database;
use tauri::State;

/// One page of the history items whose text contains every word of `query`.
#[tauri::command]
#[specta::specta]
pub fn search_clipboard_items(
    query: String,
    limit: u8,
    offset: u32,
    database: State<'_, Database>,
) -> Result<ClipboardsResponse, String> {
    let (rows, total) = database.search(&query, limit, offset)?;
    Ok(ClipboardsResponse {
        items: rows
            .into_iter()
            .map(Clipboard::from)
            .map(Clipboard::shortened_for_list)
            .collect(),
        total,
    })
}
