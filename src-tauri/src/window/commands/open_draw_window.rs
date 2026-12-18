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
        let link_app = app.clone();
        let window =
            tauri::WebviewWindowBuilder::new(&app, "draw", tauri::WebviewUrl::App(route.into()))
                .inner_size(800.0, 600.0)
                .on_new_window(move |url, _features| {
                    crate::window::open_draw_window_link(&link_app, &url)
                })
                .decorations(false)
                .build()
                .map_err(|e| e.to_string())?;
        let close_app = app.clone();
        window.on_window_event(move |event| {
            if let tauri::WindowEvent::Destroyed = event {
                crate::window::close_library_window(&close_app);
                crate::window::close_presentation_windows(&close_app);
            }
        });
        Ok(())
    }
}
