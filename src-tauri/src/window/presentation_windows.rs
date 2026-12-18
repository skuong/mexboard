use tauri::{AppHandle, Manager};

/// Labels of the windows a drawing is presented in. They match the labels the
/// frontend gives them in `presentation-events.ts`.
const PRESENTATION_WINDOW_LABELS: [&str; 2] = ["present-audience", "present-presenter"];

/// Closes the presentation windows, so none is left behind without its drawing.
pub fn close_presentation_windows(app: &AppHandle) {
    for label in PRESENTATION_WINDOW_LABELS {
        if let Some(window) = app.get_webview_window(label) {
            let _ = window.close();
        }
    }
}
