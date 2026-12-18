//! Creates the drawing window, which is only made when it's first needed.

use tauri::{AppHandle, WebviewUrl, WebviewWindowBuilder};

pub const DRAW_WINDOW_LABEL: &str = "draw";

/// Opens a new drawing window. `param` is a `(name, value)` pair handed to the
/// page through its route, such as the drawing to open.
pub fn create_draw_window(app: &AppHandle, param: Option<(&str, &str)>) -> tauri::Result<()> {
    let route = match param {
        Some((name, value)) => {
            let encoded =
                url::form_urlencoded::byte_serialize(value.as_bytes()).collect::<String>();
            format!("index.html#/draw?{name}={encoded}")
        }
        None => "index.html#/draw".to_string(),
    };
    let link_app = app.clone();
    WebviewWindowBuilder::new(app, DRAW_WINDOW_LABEL, WebviewUrl::App(route.into()))
        .inner_size(800.0, 600.0)
        .on_new_window(move |url, _features| super::open_new_window_in_browser(&link_app, &url))
        .decorations(false)
        .build()?;
    Ok(())
}
