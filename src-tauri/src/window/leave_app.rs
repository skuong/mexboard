use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Emitter, Manager};

#[derive(Clone, Copy, Serialize, Deserialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub enum AppExit {
    Quit,
    Restart,
}

pub fn request_app_exit(app: &AppHandle, exit: AppExit) {
    let Some(draw_window) = app.get_webview_window("draw") else {
        return leave_app(app.clone(), exit);
    };
    if draw_window.emit_to("draw", "app::leaving", exit).is_err() {
        return leave_app(app.clone(), exit);
    }
    let _ = draw_window.unminimize();
    let _ = draw_window.set_focus();
}

#[tauri::command]
#[specta::specta]
pub fn leave_app(app: AppHandle, exit: AppExit) {
    match exit {
        AppExit::Quit => app.exit(0),
        AppExit::Restart => app.restart(),
    }
}
