//! Passes files straight between this computer and the phone on the same network.
//! Must match the phone app's direct-messages.ts, DirectUploadApi.kt and
//! DirectDownloadApi.kt.

mod certificate;
mod end_signal;
mod listener;
mod local_addresses;
mod messages;
mod other_device;
mod receiving;
mod requests;

use serde_json::Value;
use tauri::AppHandle;

/// Returns whether the relay message was about a direct transfer.
pub fn handle_relay_message(app: &AppHandle, sender_named_by_server: &str, body: &Value) -> bool {
    if let Some(ask) = messages::read(body, messages::ASK_KIND) {
        receiving::answer_ask(app, sender_named_by_server, ask);
    } else {
        return false;
    }
    true
}
