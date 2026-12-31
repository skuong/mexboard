use tauri::{AppHandle, Emitter, Manager};

use super::draw_window_size::{opening_size, MIN_SIZE};

enum DrawWindowContent {
    /// A local drawing, or a new one when None.
    Drawing(Option<String>),
    /// A deck someone shared with this account, read-only.
    SharedDeck(String),
    /// The templates to start a drawing from.
    Templates,
}

#[tauri::command]
#[specta::specta]
pub async fn open_draw_window(app: AppHandle, file_name: Option<String>) -> Result<(), String> {
    show_draw_window(&app, DrawWindowContent::Drawing(file_name))
}

#[tauri::command]
#[specta::specta]
pub async fn open_shared_deck_window(app: AppHandle, deck_id: String) -> Result<(), String> {
    show_draw_window(&app, DrawWindowContent::SharedDeck(deck_id))
}

#[tauri::command]
#[specta::specta]
pub async fn open_templates(app: AppHandle) -> Result<(), String> {
    show_draw_window(&app, DrawWindowContent::Templates)
}

fn show_draw_window(app: &AppHandle, content: DrawWindowContent) -> Result<(), String> {
    if let Some(window) = app.get_webview_window("draw") {
        match content {
            DrawWindowContent::Drawing(file_name) => {
                app.emit_to("draw", "drawing::open", file_name)
            }
            DrawWindowContent::SharedDeck(deck_id) => {
                app.emit_to("draw", "drawing::open-shared-deck", deck_id)
            }
            DrawWindowContent::Templates => app.emit_to("draw", "drawing::browse-templates", ()),
        }
        .map_err(|e| e.to_string())?;
        let _ = window.set_focus();
        let _ = window.set_always_on_top(false);
        return Ok(());
    }
    let encode =
        |value: &str| url::form_urlencoded::byte_serialize(value.as_bytes()).collect::<String>();
    let route = match content {
        DrawWindowContent::Drawing(Some(name)) => {
            format!("index.html#/draw?file_name={}", encode(&name))
        }
        DrawWindowContent::Drawing(None) => "index.html#/draw".to_string(),
        DrawWindowContent::SharedDeck(deck_id) => {
            format!("index.html#/draw?shared_deck={}", encode(&deck_id))
        }
        DrawWindowContent::Templates => "index.html#/draw?templates=true".to_string(),
    };
    let link_app = app.clone();
    let (width, height) = opening_size(app);
    let window =
        tauri::WebviewWindowBuilder::new(app, "draw", tauri::WebviewUrl::App(route.into()))
            .inner_size(width, height)
            .min_inner_size(MIN_SIZE.0, MIN_SIZE.1)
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
            crate::drawing_jobs::forget_open_drawing(&close_app);
            crate::window::close_presentation_windows(&close_app);
        }
    });
    Ok(())
}
