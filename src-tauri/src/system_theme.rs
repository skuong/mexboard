//! The OS light/dark setting, for platforms where Tauri can't report changes.
//!
//! On Linux, Tauri's window theme API only works at startup. tao reads the
//! desktop portal's `color-scheme` once when a window is created and keeps
//! returning that cached value, and it sends `ThemeChanged` with an id that
//! matches no window, so the webview never hears about a change. So on Linux
//! we read and watch the portal ourselves and tell every window.
//!
//! Changes are only passed on while at least one window is visible. While
//! every window is hidden they are ignored, and the webview reads the theme
//! again when a window is shown and gains focus.

use tauri::AppHandle;

/// Sent to every window with `"dark"` or `"light"` when the OS setting changes
/// while at least one window is visible.
pub const SYSTEM_THEME_CHANGED_EVENT: &str = "system-theme-changed";

/// The OS theme, `"dark"` or `"light"`, read fresh from the desktop. Returns
/// `null` where the window theme API already works (macOS, Windows) or when
/// the desktop has no preference, so the app falls back to that instead.
#[tauri::command]
#[specta::specta]
pub fn get_system_theme() -> Option<String> {
    #[cfg(target_os = "linux")]
    {
        portal::read().map(str::to_owned)
    }
    #[cfg(not(target_os = "linux"))]
    {
        None
    }
}

/// Starts listening for OS theme changes (Linux only).
pub fn watch(app: &AppHandle) {
    #[cfg(target_os = "linux")]
    portal::watch(app.clone());
    #[cfg(not(target_os = "linux"))]
    let _ = app;
}

#[cfg(target_os = "linux")]
mod portal {
    use super::SYSTEM_THEME_CHANGED_EVENT;
    use dbus::{arg::Variant, blocking::Connection, message::MatchRule};
    use std::time::Duration;
    use tauri::{AppHandle, Emitter, Manager};

    const DESTINATION: &str = "org.freedesktop.portal.Desktop";
    const PATH: &str = "/org/freedesktop/portal/desktop";
    const SETTINGS_INTERFACE: &str = "org.freedesktop.portal.Settings";
    const NAMESPACE: &str = "org.freedesktop.appearance";
    const KEY: &str = "color-scheme";

    fn color_scheme_to_theme(color_scheme: u32) -> Option<&'static str> {
        match color_scheme {
            1 => Some("dark"),
            2 => Some("light"),
            _ => None, // No preference
        }
    }

    pub fn read() -> Option<&'static str> {
        let connection = Connection::new_session().ok()?;
        let proxy = connection.with_proxy(DESTINATION, PATH, Duration::from_secs(2));
        let (value,): (Variant<Variant<u32>>,) = proxy
            .method_call(SETTINGS_INTERFACE, "Read", (NAMESPACE, KEY))
            .map_err(|e| log::debug!("Unable to read the portal color scheme: {e}"))
            .ok()?;

        color_scheme_to_theme(value.0 .0)
    }

    fn is_any_window_visible(app: &AppHandle) -> bool {
        app.webview_windows()
            .values()
            .any(|window| window.is_visible().unwrap_or(false))
    }

    pub fn watch(app: AppHandle) {
        let spawned = std::thread::Builder::new()
            .name("system-theme-watch".into())
            .spawn(move || {
                let connection = match Connection::new_session() {
                    Ok(connection) => connection,
                    Err(e) => {
                        log::debug!("Unable to watch the OS theme: {e}");
                        return;
                    }
                };

                let rule = MatchRule::new_signal(SETTINGS_INTERFACE, "SettingChanged");
                let added = connection.add_match(rule, move |_: (), _, message| {
                    let mut args = message.iter_init();
                    if let (Ok(NAMESPACE), Ok(KEY), Ok(value)) = (
                        args.read::<&str>(),
                        args.read::<&str>(),
                        args.read::<Variant<u32>>(),
                    ) {
                        let theme = color_scheme_to_theme(value.0);
                        // Hidden windows catch up when they are shown and focused.
                        if let Some(theme) = theme.filter(|_| is_any_window_visible(&app)) {
                            if let Err(e) = app.emit(SYSTEM_THEME_CHANGED_EVENT, theme) {
                                log::warn!("Unable to send the OS theme change: {e}");
                            }
                        }
                    }
                    true
                });
                if let Err(e) = added {
                    log::debug!("Unable to watch the OS theme: {e}");
                    return;
                }

                loop {
                    if let Err(e) = connection.process(Duration::from_secs(60)) {
                        log::warn!("Stopped watching the OS theme: {e}");
                        break;
                    }
                }
            });

        if let Err(e) = spawned {
            log::warn!("Unable to start watching the OS theme: {e}");
        }
    }
}
