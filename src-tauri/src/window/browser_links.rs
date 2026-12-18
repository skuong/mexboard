//! Opens links that a page wants in a new window in the system browser.
//!
//! WebKitGTK drops such links when no handler is set, and the opener plugin
//! only catches links whose target is `_blank`. Excalidraw's "Browse
//! libraries" uses its own target, so without this it does nothing.

use tauri::{webview::NewWindowResponse, AppHandle, Runtime, Url};
use tauri_plugin_opener::OpenerExt;

pub fn open_new_window_in_browser<R: Runtime>(
    app: &AppHandle<R>,
    url: &Url,
) -> NewWindowResponse<R> {
    if is_web_link(url) {
        if let Err(error) = app.opener().open_url(url.as_str(), None::<&str>) {
            log::warn!(
                "Failed to open {} in the browser: {error}",
                crate::deep_link::redact(url)
            );
        }
    } else {
        log::warn!("Blocked a new window for {}", url.scheme());
    }
    NewWindowResponse::Deny
}

fn is_web_link(url: &Url) -> bool {
    matches!(url.scheme(), "http" | "https")
}

#[cfg(test)]
mod tests {
    use super::is_web_link;
    use tauri::Url;

    #[test]
    fn only_web_links_go_to_the_browser() {
        assert!(is_web_link(
            &Url::parse("https://libraries.excalidraw.com/?a=1").unwrap()
        ));
        assert!(is_web_link(&Url::parse("http://example.com").unwrap()));
        assert!(!is_web_link(&Url::parse("file:///etc/passwd").unwrap()));
        assert!(!is_web_link(&Url::parse("mexboard://draw").unwrap()));
    }
}
