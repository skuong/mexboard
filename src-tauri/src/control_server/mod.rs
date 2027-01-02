mod agent_policy;
mod caller;
mod connection;
mod drawing_router;
mod handlers;
mod library_router;
mod mxb_policy;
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

const HISTORY_CHANGED_EVENT: &str = "clipboard::history-changed";
const SETTING_CHANGED_EVENT: &str = "settings::changed";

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
