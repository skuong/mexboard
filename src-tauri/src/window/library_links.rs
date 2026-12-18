//! Brings libraries picked on libraries.excalidraw.com into the drawing window.
//!
//! The site's "Add to Excalidraw" opens `mexboard://draw/library#addLibrary=…`.
//! The drawing window may be closed by then, or Mexboard may not be running,
//! so the link is handed over here instead of to whatever window is open.

use tauri::{AppHandle, Emitter, Manager, Url};

use super::draw_window::{create_draw_window, DRAW_WINDOW_LABEL};

pub fn is_library_link(url: &Url) -> bool {
    url.host_str() == Some("draw") && url.path() == "/library"
}

/// Gives the link to the drawing window, opening the window if needed.
pub fn open_library_link(app: &AppHandle, link: &Url) {
    let result = match app.get_webview_window(DRAW_WINDOW_LABEL) {
        Some(window) => {
            let _ = window.set_focus();
            app.emit_to(DRAW_WINDOW_LABEL, "drawing::add-library", link.as_str())
        }
        None => create_draw_window(app, Some(("add_library", link.as_str()))),
    };
    if let Err(error) = result {
        log::warn!("Failed to hand a library link to the drawing window: {error}");
    }
}

#[cfg(test)]
mod tests {
    use super::is_library_link;
    use tauri::Url;

    #[test]
    fn spots_library_links() {
        let library = Url::parse("mexboard://draw/library#addLibrary=https%3A%2F%2Fx").unwrap();
        let sign_in = Url::parse("mexboard://api/auth/magic-link/verify?token=x").unwrap();
        assert!(is_library_link(&library));
        assert!(!is_library_link(&sign_in));
        assert!(!is_library_link(
            &Url::parse("mexboard://draw/other").unwrap()
        ));
    }
}
