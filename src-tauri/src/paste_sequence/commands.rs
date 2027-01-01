use super::PasteSequence;
use tauri::{AppHandle, Manager};

#[tauri::command]
#[specta::specta]
pub fn line_up_clips_to_paste(ids: Vec<u32>, app_handle: AppHandle) {
    app_handle.state::<PasteSequence>().line_up(ids);
    if let Some(window) = app_handle.get_webview_window("main") {
        let _ = window.hide();
    }
}
