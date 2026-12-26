use dbus::{arg::Variant, blocking::Connection, message::MatchRule, Message};
use std::time::Duration;
use tauri::{AppHandle, Emitter, Manager};

/// Matches SYSTEM_THEME_CHANGED_EVENT in src/hooks/use-system-theme.ts.
const SYSTEM_THEME_CHANGED_EVENT: &str = "system-theme-changed";

const DESTINATION: &str = "org.freedesktop.portal.Desktop";
const PATH: &str = "/org/freedesktop/portal/desktop";
const SETTINGS_INTERFACE: &str = "org.freedesktop.portal.Settings";
const NAMESPACE: &str = "org.freedesktop.appearance";
const KEY: &str = "color-scheme";

pub fn read_theme() -> Option<&'static str> {
    let connection = Connection::new_session().ok()?;
    let proxy = connection.with_proxy(DESTINATION, PATH, Duration::from_secs(2));
    let (value,): (Variant<Variant<u32>>,) = proxy
        .method_call(SETTINGS_INTERFACE, "Read", (NAMESPACE, KEY))
        .map_err(|error| log::debug!("Unable to read the portal color scheme: {error}"))
        .ok()?;

    color_scheme_to_theme(value.0 .0)
}

pub fn watch_theme(app: AppHandle) {
    let spawned = std::thread::Builder::new()
        .name("system-theme-watch".into())
        .spawn(move || match subscribe_to_theme_changes(app) {
            Ok(connection) => receive_until_disconnected(&connection),
            Err(error) => log::debug!("Unable to watch the OS theme: {error}"),
        });
    if let Err(error) = spawned {
        log::warn!("Unable to start watching the OS theme: {error}");
    }
}

fn subscribe_to_theme_changes(app: AppHandle) -> Result<Connection, dbus::Error> {
    let connection = Connection::new_session()?;
    let setting_changed = MatchRule::new_signal(SETTINGS_INTERFACE, "SettingChanged");
    connection.add_match(setting_changed, move |_: (), _, message| {
        if let Some(theme) = changed_theme(message) {
            tell_windows_if_any_is_visible(&app, theme);
        }
        true
    })?;
    Ok(connection)
}

fn receive_until_disconnected(connection: &Connection) {
    loop {
        if let Err(error) = connection.process(Duration::from_secs(60)) {
            log::warn!("Stopped watching the OS theme: {error}");
            return;
        }
    }
}

fn changed_theme(setting_changed: &Message) -> Option<&'static str> {
    let mut args = setting_changed.iter_init();
    let namespace = args.read::<&str>().ok()?;
    let key = args.read::<&str>().ok()?;
    let value = args.read::<Variant<u32>>().ok()?;
    if (namespace, key) != (NAMESPACE, KEY) {
        return None;
    }
    color_scheme_to_theme(value.0)
}

/// While every window is hidden the change is skipped: the webview reads the
/// theme again when a window is shown and gains focus.
fn tell_windows_if_any_is_visible(app: &AppHandle, theme: &str) {
    let is_any_window_visible = app
        .webview_windows()
        .values()
        .any(|window| window.is_visible().unwrap_or(false));
    if !is_any_window_visible {
        return;
    }
    if let Err(error) = app.emit(SYSTEM_THEME_CHANGED_EVENT, theme) {
        log::warn!("Unable to send the OS theme change: {error}");
    }
}

fn color_scheme_to_theme(color_scheme: u32) -> Option<&'static str> {
    const PREFERS_DARK: u32 = 1;
    const PREFERS_LIGHT: u32 = 2;
    match color_scheme {
        PREFERS_DARK => Some("dark"),
        PREFERS_LIGHT => Some("light"),
        _ => None,
    }
}

#[cfg(test)]
#[path = "portal_tests.rs"]
mod tests;
