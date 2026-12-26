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
        if urls.iter().any(is_deck_link) {
            // The main window shows the deck or asks about it, so it has to be seen.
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

/// Sign-in links are mexboard://api/auth/…; deck links are handled by the window.
fn is_sign_in_link(url: &Url) -> bool {
    url.host_str() == Some("api") && url.path().starts_with("/auth/")
}

/// "Copy into Mexboard" on a deck page opens mexboard://library/<deck id>, and
/// "Open in Mexboard" on an invite page opens mexboard://shared/<deck id>.
fn is_deck_link(url: &Url) -> bool {
    matches!(url.host_str(), Some("library" | "shared"))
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
    use super::{is_deck_link, is_sign_in_link, redact};
    use url::Url;

    #[test]
    fn tells_sign_in_links_from_deck_links() {
        let sign_in = Url::parse("mexboard://api/auth/magic-link/verify?token=x").unwrap();
        assert!(is_sign_in_link(&sign_in));
        assert!(!is_deck_link(&sign_in));
        for link in ["mexboard://library/0b7c", "mexboard://shared/0b7c"] {
            let deck = Url::parse(link).unwrap();
            assert!(is_deck_link(&deck));
            assert!(!is_sign_in_link(&deck));
        }
    }

    #[test]
    fn drops_the_query_and_fragment() {
        let url =
            Url::parse("mexboard://api/auth/magic-link/verify?token=secret#also-secret").unwrap();
        assert_eq!(redact(&url), "mexboard://api/auth/magic-link/verify");
    }
}
