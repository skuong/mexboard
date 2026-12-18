//! Hands a library picked in the libraries window to the drawing window.
//!
//! The site's "Add to Excalidraw" goes to the drawing window's return URL,
//! `mexboard://draw/library#addLibrary=…`. That URL is never opened: the
//! libraries window catches it, passes it on and closes.

use tauri::{AppHandle, Emitter, Manager, Url};

use super::library_window::close_library_window;

const DRAW_WINDOW_LABEL: &str = "draw";

/// If `url` is "Add to Excalidraw", gives it to the drawing window and closes
/// the libraries window. Returns whether it was.
pub fn hand_back_library(app: &AppHandle, url: &Url) -> bool {
    if !is_add_library_link(url) {
        return false;
    }
    if let Err(error) = app.emit_to(DRAW_WINDOW_LABEL, "drawing::add-library", url.as_str()) {
        log::warn!("Failed to hand the library to the drawing window: {error}");
    }
    let app = app.clone();
    tauri::async_runtime::spawn(async move {
        if let Some(draw_window) = app.get_webview_window(DRAW_WINDOW_LABEL) {
            let _ = draw_window.set_focus();
        }
        close_library_window(&app);
    });
    true
}

fn is_add_library_link(url: &Url) -> bool {
    url.scheme() == crate::cli::DEEP_LINK_SCHEME
        && url.host_str() == Some("draw")
        && url.path() == "/library"
}

#[cfg(test)]
mod tests {
    use super::is_add_library_link;
    use tauri::Url;

    #[test]
    fn spots_add_to_excalidraw_links() {
        let add = Url::parse("mexboard://draw/library#addLibrary=https%3A%2F%2Fx&token=t").unwrap();
        assert!(is_add_library_link(&add));
        assert!(!is_add_library_link(
            &Url::parse("mexboard://api/auth/x").unwrap()
        ));
        assert!(!is_add_library_link(
            &Url::parse("https://draw/library").unwrap()
        ));
    }
}
