use serde::Serialize;
use tauri::{AppHandle, Emitter, Manager};

use super::envelope::open_envelope;
use super::RelayReplayGuard;
use crate::file_transfers::direct::handle_relay_message;
use crate::sync_encryption::state::SyncEncryptionState;

/// A relay message as the app's windows get it, in the `relay::message` event.
#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ReceivedRelayMessage {
    pub from_device_id: String,
    pub body: serde_json::Value,
}

/// Opens a relay message from another device and hands its body to the app's
/// windows. One that doesn't open, is old or was seen before is dropped.
pub fn receive_relay(app: &AppHandle, from_device_id: String, payload: &str) {
    let Some(key) = app.state::<SyncEncryptionState>().usable_key() else {
        return log::debug!("Dropped a relay message: this device has no key yet");
    };
    let envelope = match open_envelope(&key, payload) {
        Ok(envelope) => envelope,
        Err(error) => return log::warn!("Dropped a relay message: {error}"),
    };
    let now = chrono::Utc::now().timestamp_millis();
    if !app.state::<RelayReplayGuard>().accept(&envelope, now) {
        return log::warn!("Dropped a relay message that was old or seen before");
    }
    if handle_relay_message(app, &from_device_id, &envelope.body) {
        return;
    }
    let message = ReceivedRelayMessage {
        from_device_id,
        body: envelope.body,
    };
    let _ = app.emit("relay::message", message);
}
