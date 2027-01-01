use crate::clipboard::ClipboardsResponse;
use crate::database::Database;
use tauri::State;

#[tauri::command]
#[specta::specta]
pub fn get_all_clipboard_items(
    limit: u8,
    offset: u32,
    database: State<'_, Database>,
) -> Result<ClipboardsResponse, String> {
    Ok(ClipboardsResponse::from_page(
        database.get_all_pinned_first(limit, offset)?,
    ))
}
