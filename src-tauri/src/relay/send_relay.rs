use serde_json::Value;
use tauri::{AppHandle, Manager};

use super::envelope::{seal_envelope, RelayEnvelope};
use crate::sync_encryption::state::SyncEncryptionState;
use crate::websocket::{relay_frame, WebSocketState};

pub async fn send_relay(
    app: &AppHandle,
    body: Value,
    to_device_ids: Option<&[String]>,
) -> Result<(), String> {
    let key = app
        .state::<SyncEncryptionState>()
        .usable_key()
        .ok_or("Turn on encryption and get the sync key to reach your other devices")?;
    let envelope = RelayEnvelope::new(body, chrono::Utc::now().timestamp_millis());
    let frame = relay_frame(&seal_envelope(&key, &envelope), to_device_ids);
    app.state::<WebSocketState>().send_frame(frame).await
}
