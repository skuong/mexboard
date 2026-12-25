use crate::clipboard::ClipboardsResponse;
use crate::database::Database;
use tauri::State;

/// One page of the clips whose text contains every word of `query`, newest
/// first. With `pinned_only`, only the pinned ones.
#[tauri::command]
#[specta::specta]
pub fn search_clipboard_items(
    query: String,
    pinned_only: bool,
    limit: u8,
    offset: u32,
    database: State<'_, Database>,
) -> Result<ClipboardsResponse, String> {
    let page = if pinned_only {
        database.search_favorites(&query, limit, offset)
    } else {
        database.search(&query, limit, offset)
    };
    Ok(ClipboardsResponse::from_page(page?))
}
