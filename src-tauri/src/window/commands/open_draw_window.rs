use tauri::{AppHandle, Emitter, Manager};

#[tauri::command]
#[specta::specta]
pub async fn open_draw_window(app: AppHandle, file_name: Option<String>) -> Result<(), String> {
    if let Some(window) = app.get_webview_window("draw") {
        app.emit_to("draw", "drawing::open", file_name)
            .map_err(|e| e.to_string())?;
        let _ = window.set_focus();
        let _ = window.set_always_on_top(false);
        Ok(())
    } else {
        let route = match file_name {
            Some(name) => {
                let encoded =
                    url::form_urlencoded::byte_serialize(name.as_bytes()).collect::<String>();
                format!("index.html#/draw?file_name={encoded}")
            }
            None => "index.html#/draw".to_string(),
        };
        tauri::WebviewWindowBuilder::new(&app, "draw", tauri::WebviewUrl::App(route.into()))
            .inner_size(800.0, 600.0)
            .decorations(false)
            .build()
            .map_err(|e| e.to_string())?;
        Ok(())
    }
}
