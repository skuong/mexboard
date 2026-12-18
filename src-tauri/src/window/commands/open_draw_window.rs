use tauri::{AppHandle, Emitter, Manager};

use crate::window::draw_window::{create_draw_window, DRAW_WINDOW_LABEL};

#[tauri::command]
#[specta::specta]
pub async fn open_draw_window(app: AppHandle, file_name: Option<String>) -> Result<(), String> {
    let Some(window) = app.get_webview_window(DRAW_WINDOW_LABEL) else {
        let param = file_name.as_deref().map(|name| ("file_name", name));
        return create_draw_window(&app, param).map_err(|e| e.to_string());
    };
    app.emit_to(DRAW_WINDOW_LABEL, "drawing::open", file_name)
        .map_err(|e| e.to_string())?;
    let _ = window.set_focus();
    let _ = window.set_always_on_top(false);
    Ok(())
}
