use super::main_window::was_just_hidden_on_blur;
use tauri::{AppHandle, Manager, Runtime};

/// Shows and focuses the main window, or hides it when it's showing.
pub fn toggle_main<R: Runtime>(app: &AppHandle<R>) {
    let Some(window) = app.get_webview_window("main") else {
        return;
    };
    if window.is_visible().unwrap_or(false) {
        let _ = window.hide();
        return;
    }
    if was_just_hidden_on_blur() {
        // It was showing when the shortcut was pressed, so this press hides it.
        return;
    }
    // Opening the window ends any "paste in order" run.
    app.state::<crate::paste_sequence::PasteSequence>().reset();
    let _ = window.show();
    let _ = window.set_focus();
}
