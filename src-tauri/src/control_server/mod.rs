//! The local socket that `mxb` and, later, agents use to talk to the app.
//!
//! The app stays the only thing that reads or writes clips and settings:
//! clients send JSON-RPC requests, one per line, and the app answers each.
//! Only the user who runs Mexboard can connect.

mod agent_policy;
mod caller;
mod connection;
mod drawing_router;
mod handlers;
mod router;

#[cfg(unix)]
mod listener_unix;
#[cfg(unix)]
use listener_unix as listener;
#[cfg(windows)]
mod listener_windows;
#[cfg(windows)]
use listener_windows as listener;

use mexboard_protocol::methods::settings::SettingInfo;
use tauri::{AppHandle, Emitter};

/// Tells the main window to reload the history after something outside it
/// changed the history: a copy in another app, or a client of the socket.
const HISTORY_CHANGED_EVENT: &str = "clipboard::history-changed";
/// Tells the main window which setting a client changed and its new value.
const SETTING_CHANGED_EVENT: &str = "settings::changed";

/// Starts listening in the background. Mexboard works without the socket,
/// so a failure is only logged.
pub fn start(app: &AppHandle) {
    let app = app.clone();
    tauri::async_runtime::spawn(async move {
        if let Err(error) = listener::listen(app).await {
            log::warn!("mxb can't reach Mexboard: the control socket failed: {error}");
        }
    });
}

pub(crate) fn notify_history_changed(app: &AppHandle) {
    let _ = app.emit_to("main", HISTORY_CHANGED_EVENT, ());
}

pub(crate) fn notify_setting_changed(app: &AppHandle, setting: &SettingInfo) {
    let _ = app.emit_to("main", SETTING_CHANGED_EVENT, setting);
}
