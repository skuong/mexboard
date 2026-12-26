//! The OS light/dark setting, for platforms where Tauri can't report changes.
//!
//! On Linux, Tauri's window theme API only works at startup. tao reads the
//! desktop portal's `color-scheme` once when a window is created and keeps
//! returning that cached value, and it sends `ThemeChanged` with an id that
//! matches no window, so the webview never hears about a change. So on Linux
//! we read and watch the portal ourselves and tell every window.

#[cfg(target_os = "linux")]
mod portal;

use tauri::AppHandle;

/// The OS theme, `"dark"` or `"light"`, read fresh from the desktop. Returns
/// `null` where the window theme API already works (macOS, Windows) or when
/// the desktop has no preference, so the app falls back to that instead.
#[tauri::command]
#[specta::specta]
pub fn get_system_theme() -> Option<String> {
    #[cfg(target_os = "linux")]
    return portal::read_theme().map(str::to_owned);

    #[cfg(not(target_os = "linux"))]
    return None;
}

/// Starts listening for OS theme changes (Linux only).
pub fn watch(app: &AppHandle) {
    #[cfg(target_os = "linux")]
    portal::watch_theme(app.clone());
    #[cfg(not(target_os = "linux"))]
    let _ = app;
}
