//! Shows libraries.excalidraw.com in a Mexboard window for the drawing
//! window's "Browse libraries". Only that site loads in the window; other
//! links open in the system browser.

use tauri::{
    webview::NewWindowResponse, AppHandle, Manager, Url, WebviewUrl, WebviewWindowBuilder,
};

use super::browser_links::{open_in_browser, open_new_window_in_browser};
use super::library_handoff::hand_back_library;

pub const LIBRARY_WINDOW_LABEL: &str = "draw-library";
const LIBRARY_SITE_HOST: &str = "libraries.excalidraw.com";

/// Handles a link the drawing window wants in a new window.
pub fn open_draw_window_link(app: &AppHandle, url: &Url) -> NewWindowResponse<tauri::Wry> {
    if !is_library_site(url) {
        return open_new_window_in_browser(app, url);
    }
    show_library_window_later(app, url);
    NewWindowResponse::Deny
}

/// Closes the libraries window, which only makes sense beside a drawing window.
pub fn close_library_window(app: &AppHandle) {
    if let Some(window) = app.get_webview_window(LIBRARY_WINDOW_LABEL) {
        let _ = window.close();
    }
}

fn is_library_site(url: &Url) -> bool {
    url.scheme() == "https" && url.host_str() == Some(LIBRARY_SITE_HOST)
}

fn show_library_window_later(app: &AppHandle, url: &Url) {
    let (app, url) = (app.clone(), url.clone());
    // Making or changing a window inside a webview callback can deadlock.
    tauri::async_runtime::spawn(async move { show_library_window(&app, url) });
}

fn show_library_window(app: &AppHandle, url: Url) {
    if let Some(window) = app.get_webview_window(LIBRARY_WINDOW_LABEL) {
        if let Err(error) = window.navigate(url).and_then(|_| window.set_focus()) {
            log::warn!("Failed to show the libraries window: {error}");
        }
        return;
    }
    let (navigation_app, new_window_app) = (app.clone(), app.clone());
    let result = WebviewWindowBuilder::new(app, LIBRARY_WINDOW_LABEL, WebviewUrl::External(url))
        .title("Excalidraw libraries")
        .inner_size(1000.0, 760.0)
        .on_navigation(move |url| {
            if hand_back_library(&navigation_app, url) {
                return false;
            }
            if is_library_site(url) {
                return true;
            }
            open_in_browser(&navigation_app, url);
            false
        })
        .on_new_window(move |url, _features| {
            if !hand_back_library(&new_window_app, &url) {
                if is_library_site(&url) {
                    show_library_window_later(&new_window_app, &url);
                } else {
                    open_in_browser(&new_window_app, &url);
                }
            }
            NewWindowResponse::Deny
        })
        .build();
    if let Err(error) = result {
        log::warn!("Failed to open the libraries window: {error}");
    }
}
