use tauri::{AppHandle, Manager, WebviewWindow};

#[tauri::command]
#[specta::specta]
pub fn refresh_hidden_window(app: AppHandle) -> Result<(), String> {
    let window = app
        .get_webview_window("main")
        .ok_or("The main window isn't open")?;
    reload_in_a_new_process(window).map_err(|error| error.to_string())
}

/// WebKitGTK keeps most of a page's memory over a plain reload, so its
/// process has to end too. Session storage and the address outlive it.
#[cfg(target_os = "linux")]
fn reload_in_a_new_process(window: WebviewWindow) -> tauri::Result<()> {
    use crate::drawing_jobs::DrawingJobs;
    use gtk::prelude::WidgetExt;
    use webkit2gtk::WebViewExt;

    let app = window.app_handle().clone();
    window.with_webview(move |webview| {
        let page = webview.inner();
        let is_showing = page.is_mapped();
        if is_showing || !app.state::<DrawingJobs>().hold_until_main_window_reloads() {
            return;
        }
        page.terminate_web_process();
        page.reload();
        log::info!("Refreshed the hidden window");
    })
}

#[cfg(not(target_os = "linux"))]
fn reload_in_a_new_process(_window: WebviewWindow) -> tauri::Result<()> {
    Ok(())
}
