use tauri::{AppHandle, Manager};

const PRESENTATION_WINDOW_LABELS: [&str; 2] = ["present-audience", "present-presenter"];

pub fn close_presentation_windows(app: &AppHandle) {
    for label in PRESENTATION_WINDOW_LABELS {
        if let Some(window) = app.get_webview_window(label) {
            let _ = window.close();
        }
    }
}
