use super::main_window::was_just_hidden_on_blur;
use tauri::{AppHandle, Manager};

/// Shows and focuses the main window, or hides it when it's showing.
/// `activation_token` is the Wayland desktop's permission to take focus.
pub fn toggle_main(app: &AppHandle, activation_token: Option<&str>) {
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
    super::show_main(app, activation_token);
}
