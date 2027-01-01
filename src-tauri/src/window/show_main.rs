use tauri::{AppHandle, Manager, WebviewWindow};

pub fn show_main(app: &AppHandle, activation_token: Option<&str>) {
    let Some(window) = app.get_webview_window("main") else {
        return;
    };
    let _ = window.show();
    match activation_token {
        Some(token) => activate_with_token(&window, token),
        None => {
            let _ = window.set_focus();
        }
    }
}

#[cfg(target_os = "linux")]
fn activate_with_token(window: &WebviewWindow, token: &str) {
    use gtk::prelude::WidgetExt;

    let window = window.clone();
    let token = token.to_owned();
    let result = window.clone().run_on_main_thread(move || {
        let gdk_window = window
            .gtk_window()
            .ok()
            .and_then(|gtk_window| gtk_window.window());
        match gdk_window {
            Some(gdk_window) => gdk_window.set_startup_id(&token),
            None => {
                let _ = window.set_focus();
            }
        }
    });
    if let Err(error) = result {
        log::warn!("Failed to activate the main window: {error}");
    }
}

#[cfg(not(target_os = "linux"))]
fn activate_with_token(window: &WebviewWindow, _token: &str) {
    let _ = window.set_focus();
}
