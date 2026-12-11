use tauri::{Manager, WindowEvent};

/// Hides the main window instead of closing it, and whenever it loses focus.
pub fn setup(app: &tauri::App) {
    let Some(window) = app.get_webview_window("main") else {
        return;
    };
    let handle = window.clone();
    window.on_window_event(move |event| match event {
        WindowEvent::CloseRequested { api, .. } => {
            api.prevent_close();
            let _ = handle.hide();
        }
        WindowEvent::Focused(false) => {
            let _ = handle.hide();
        }
        _ => {}
    });
}
