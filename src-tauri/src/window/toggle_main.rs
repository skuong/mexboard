use super::main_window::was_just_hidden_on_blur;
use tauri::{AppHandle, Manager};

pub fn toggle_main(app: &AppHandle, activation_token: Option<&str>) {
    let Some(window) = app.get_webview_window("main") else {
        return;
    };
    if window.is_visible().unwrap_or(false) {
        let _ = window.hide();
        return;
    }
    if was_just_hidden_on_blur() {
        return;
    }
    app.state::<crate::paste_sequence::PasteSequence>()
        .end_run();
    super::show_main(app, activation_token);
}
