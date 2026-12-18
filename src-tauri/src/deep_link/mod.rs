#[cfg(target_os = "linux")]
mod linux;

use tauri::AppHandle;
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
        if !urls.is_empty() {
            // The URL carries the sign-in token, so it must not be shown: the OS
            // keeps notifications in its history.
            let _ = app_handle
                .notification()
                .builder()
                .title("Mexboard")
                .body("Sign-in link received")
                .show();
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
    use super::redact;
    use url::Url;

    #[test]
    fn drops_the_query_and_fragment() {
        let url =
            Url::parse("mexboard://api/auth/magic-link/verify?token=secret#also-secret").unwrap();
        assert_eq!(redact(&url), "mexboard://api/auth/magic-link/verify");
    }
}
