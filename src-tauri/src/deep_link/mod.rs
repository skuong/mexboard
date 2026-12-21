#[cfg(target_os = "linux")]
mod linux;

use tauri::{AppHandle, Manager};
use tauri_plugin_deep_link::DeepLinkExt;
use tauri_plugin_notification::NotificationExt;
use url::Url;

pub fn handle_links(app: &AppHandle) {
    if let Ok(Some(urls)) = app.deep_link().get_current() {
        log::info!("Deep links at start-up: {:?}", redacted(&urls));
    }

    let app_handle = app.clone();
    app.deep_link().on_open_url(move |event| {
        let urls = event.urls();
        log::info!("Deep links opened: {:?}", redacted(&urls));
        if urls.iter().any(is_sign_in_link) {
            // The URL carries the sign-in token, so it must not be shown: the OS
            // keeps notifications in its history.
            let _ = app_handle
                .notification()
                .builder()
                .title("Mexboard")
                .body("Sign-in link received")
                .show();
        }
        if urls.iter().any(is_library_link) {
            // The main window asks whether to save the deck, so it has to be seen.
            if let Some(window) = app_handle.get_webview_window("main") {
                let _ = window.show();
                let _ = window.set_focus();
            }
        }
    });
}

pub fn register_all(app: &AppHandle) {
    #[cfg(target_os = "linux")]
    if let Err(error) = linux::register(app, crate::cli::DEEP_LINK_SCHEME) {
        log::warn!("Failed to register deep link scheme: {error}");
    }
    #[cfg(all(debug_assertions, windows))]
    if let Err(error) = app.deep_link().register_all() {
        log::warn!("Failed to register deep link schemes: {error}");
    }
    #[cfg(not(any(target_os = "linux", all(debug_assertions, windows))))]
    let _ = app;
}

/// Sign-in links are mexboard://api/auth/…; library links are handled by the window.
fn is_sign_in_link(url: &Url) -> bool {
    url.host_str() == Some("api") && url.path().starts_with("/auth/")
}

/// "Copy into Mexboard" on a deck page opens mexboard://library/<deck id>.
fn is_library_link(url: &Url) -> bool {
    url.host_str() == Some("library")
}

/// A URL without its query and fragment, which may hold secrets such as the
/// sign-in token, for logging.
pub fn redact(url: &Url) -> String {
    let mut url = url.clone();
    url.set_query(None);
    url.set_fragment(None);
    url.to_string()
}

fn redacted(urls: &[Url]) -> Vec<String> {
    urls.iter().map(redact).collect()
}

#[cfg(test)]
mod tests {
    use super::{is_library_link, is_sign_in_link, redact};
    use url::Url;

    #[test]
    fn tells_sign_in_links_from_library_links() {
        let sign_in = Url::parse("mexboard://api/auth/magic-link/verify?token=x").unwrap();
        let library = Url::parse("mexboard://library/0b7c").unwrap();
        assert!(is_sign_in_link(&sign_in));
        assert!(!is_sign_in_link(&library));
        assert!(is_library_link(&library));
        assert!(!is_library_link(&sign_in));
    }

    #[test]
    fn drops_the_query_and_fragment() {
        let url =
            Url::parse("mexboard://api/auth/magic-link/verify?token=secret#also-secret").unwrap();
        assert_eq!(redact(&url), "mexboard://api/auth/magic-link/verify");
    }
}
