//! The handshake, and what `mxb` asks the app to do with its window.

use mexboard_protocol::methods::app::{HelloOutput, HelloParams};
use mexboard_protocol::methods::saving::{SavingChange, SavingStatus};
use mexboard_protocol::methods::Empty;
use mexboard_protocol::PROTOCOL_VERSION;
use tauri::{AppHandle, Manager};

use crate::clipboard::monitoring::{self, MonitorState};

pub fn hello(params: HelloParams) -> HelloOutput {
    log::debug!(
        "{} connected over protocol {}",
        params.client,
        params.protocol_version
    );
    HelloOutput {
        protocol_version: PROTOCOL_VERSION,
        app_version: app_version(),
    }
}

pub fn show_window(app: &AppHandle) -> Empty {
    if let Some(window) = app.get_webview_window("main") {
        // Opening the window ends any "paste in order" run, as the shortcut does.
        app.state::<crate::paste_sequence::PasteSequence>().reset();
        let _ = window.show();
        let _ = window.set_focus();
    }
    Empty::default()
}

pub fn paste_next(app: &AppHandle) -> Empty {
    crate::paste_sequence::press(app);
    Empty::default()
}

pub fn change_saving(app: &AppHandle, change: SavingChange) -> SavingStatus {
    monitoring::change_saving(app, change);
    app.state::<MonitorState>().status()
}

/// The Cargo version, such as `1.39.0-beta.2`. Tauri's own version drops the
/// word `beta`, because installers on Windows only take numbers there.
pub(super) const APP_VERSION: &str = env!("CARGO_PKG_VERSION");

pub(super) fn app_version() -> String {
    APP_VERSION.to_string()
}
