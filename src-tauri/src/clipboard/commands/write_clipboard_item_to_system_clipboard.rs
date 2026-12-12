use crate::clipboard::history_item::HistoryContent;
use crate::clipboard::ClipboardManager;
use crate::database::Database;
use crate::paste_sequence::PasteSequence;
use tauri::{AppHandle, Manager};

/// Puts a history item back on the system clipboard.
#[tauri::command]
#[specta::specta]
pub async fn write_clipboard_item_to_system_clipboard(
    id: u32,
    app_handle: AppHandle,
) -> Result<(), String> {
    // Picking an item in the window ends any "paste in order" run.
    app_handle.state::<PasteSequence>().reset();
    let content = HistoryContent::load(&app_handle.state::<Database>(), id)?;
    content
        .write_to(&app_handle.state::<ClipboardManager>())
        .await
}
