use crate::clipboard::monitoring::{self, MonitorState, SavingChange, SavingStatus};
use crate::clipboard::{ClipboardImage, ClipboardManager};
use crate::paste_sequence::PasteSequence;
use crate::utils::simulate_ctrl_v::simulate_ctrl_v;
use tauri::{AppHandle, Manager, State};

#[tauri::command]
#[specta::specta]
pub async fn read_clipboard(
    manager: State<'_, ClipboardManager>,
) -> Result<Option<String>, String> {
    manager.read_text().await
}

#[tauri::command]
#[specta::specta]
pub async fn read_clipboard_image(
    manager: State<'_, ClipboardManager>,
) -> Result<Option<ClipboardImage>, String> {
    manager.read_image().await
}

#[tauri::command]
#[specta::specta]
pub async fn write_clipboard(
    text: String,
    manager: State<'_, ClipboardManager>,
) -> Result<(), String> {
    manager.write_text(text).await
}

/// Puts files on the clipboard as a file manager's "Copy" would, so they can
/// be pasted into a folder or a chat.
#[tauri::command]
#[specta::specta]
pub async fn write_files_to_clipboard(
    paths: Vec<String>,
    manager: State<'_, ClipboardManager>,
) -> Result<(), String> {
    let paths: Vec<std::path::PathBuf> = paths.into_iter().map(Into::into).collect();
    manager.write_files(&paths).await
}

#[tauri::command]
#[specta::specta]
pub async fn paste_emoji_to_other_app(
    emoji: String,
    manager: State<'_, ClipboardManager>,
    app_handle: AppHandle,
) -> Result<(), String> {
    paste_text_to_other_app(emoji, manager, app_handle).await
}

/// Puts the text on the clipboard, hides Mexboard and pastes the text into
/// the app that was in front before Mexboard opened.
#[tauri::command]
#[specta::specta]
pub async fn paste_text_to_other_app(
    text: String,
    manager: State<'_, ClipboardManager>,
    app_handle: AppHandle,
) -> Result<(), String> {
    // Pasting from the window ends any "paste in order" run.
    app_handle.state::<PasteSequence>().reset();
    // If the clipboard wasn't updated, pasting would insert whatever was there before.
    manager.write_text(text).await?;

    if let Some(window) = app_handle.get_webview_window("main") {
        let _ = window.hide();
    }

    simulate_ctrl_v().await
}

#[tauri::command]
#[specta::specta]
pub async fn reinitialize_clipboard(manager: State<'_, ClipboardManager>) -> Result<(), String> {
    manager.reinitialize()
}

#[tauri::command]
#[specta::specta]
pub fn get_saving_status(state: State<'_, MonitorState>) -> SavingStatus {
    state.status()
}

/// Pauses or resumes saving new copies.
#[tauri::command]
#[specta::specta]
pub fn change_saving(change: SavingChange, app: AppHandle) {
    monitoring::change_saving(&app, change);
}
