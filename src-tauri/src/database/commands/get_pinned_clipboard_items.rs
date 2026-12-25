use crate::clipboard::ClipboardsResponse;
use crate::database::Database;
use tauri::State;

/// One page of the pinned clips, newest first.
#[tauri::command]
#[specta::specta]
pub fn get_pinned_clipboard_items(
    limit: u8,
    offset: u32,
    database: State<'_, Database>,
) -> Result<ClipboardsResponse, String> {
    Ok(ClipboardsResponse::from_page(
        database.get_favorites(limit, offset)?,
    ))
}
