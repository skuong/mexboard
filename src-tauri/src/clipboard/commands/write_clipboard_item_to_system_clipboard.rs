use crate::clipboard::history_item::HistoryContent;
use crate::clipboard::ClipboardManager;
use crate::database::Database;
use crate::paste_sequence::PasteSequence;
use tauri::{AppHandle, Manager};

#[tauri::command]
#[specta::specta]
pub async fn write_clipboard_item_to_system_clipboard(
    id: u32,
    app_handle: AppHandle,
) -> Result<(), String> {
    app_handle.state::<PasteSequence>().end_run();
    let content = HistoryContent::load(&app_handle.state::<Database>(), id)?;
    content
        .write_to(&app_handle.state::<ClipboardManager>())
        .await
}
