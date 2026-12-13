use crate::sync_encryption::sealed_clip::seal_clip;
use crate::sync_encryption::state::{AccountEncryption, SyncEncryptionState};
use crate::websocket::protocol::clip_frame;
use crate::websocket::WebSocketState;
use futures_util::SinkExt;
use tauri::{command, State};
use tokio_tungstenite::tungstenite::Message;

/// Shares text with the user's other devices, sealed when encryption is on.
/// Nothing is sent while this device waits for approval: the server would
/// refuse plain text, and the device has no key to seal with.
#[command]
#[specta::specta]
pub async fn send_text_via_websocket(
    state: State<'_, WebSocketState>,
    encryption: State<'_, SyncEncryptionState>,
    message: String,
) -> Result<(), String> {
    let frame = match (encryption.account(), encryption.usable_key()) {
        (AccountEncryption::On { .. }, Some(key)) => clip_frame(
            &seal_clip(&key, &message).map_err(|error| error.to_string())?,
            true,
        ),
        (AccountEncryption::On { .. }, None) => {
            return Err("Waiting for approval to get the sync key".into())
        }
        (AccountEncryption::Off, _) => clip_frame(&message, false),
        (AccountEncryption::Unknown, _) => {
            return Err("The encryption setting isn't known yet".into())
        }
    };

    let mut writer = state.writer.lock().await;
    let writer = writer.as_mut().ok_or("Not connected")?;
    writer
        .send(Message::text(frame))
        .await
        .map_err(|error| error.to_string())
}
