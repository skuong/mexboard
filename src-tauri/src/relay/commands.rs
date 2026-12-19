use tauri::{command, State};

use super::envelope::{seal_envelope, RelayEnvelope};
use crate::sync_encryption::state::SyncEncryptionState;
use crate::websocket::{relay_frame, WebSocketState};

/// Sends a message straight to the user's other connected devices, or to the
/// chosen ones. `body` is JSON. It is always sealed, so nothing is sent while
/// this device has no sync key.
#[command]
#[specta::specta]
pub async fn send_relay_message(
    socket: State<'_, WebSocketState>,
    encryption: State<'_, SyncEncryptionState>,
    body: String,
    to_device_ids: Option<Vec<String>>,
) -> Result<(), String> {
    let body = serde_json::from_str(&body).map_err(|_| "The message isn't JSON".to_string())?;
    let key = encryption
        .usable_key()
        .ok_or("Turn on encryption and get the sync key to reach your other devices")?;
    let envelope = RelayEnvelope::new(body, chrono::Utc::now().timestamp_millis());
    let frame = relay_frame(&seal_envelope(&key, &envelope), to_device_ids.as_deref());
    socket.send_frame(frame).await
}
