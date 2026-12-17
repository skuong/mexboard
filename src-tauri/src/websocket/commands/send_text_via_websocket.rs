use crate::sync_encryption::sealed_clip::seal_clip;
use crate::sync_encryption::state::{AccountEncryption, SyncEncryptionState};
use crate::websocket::protocol::clip_frame;
use crate::websocket::WebSocketState;
use futures_util::SinkExt;
use tauri::{command, State};
use tokio_tungstenite::tungstenite::Message;

/// Shares text with the user's other devices, sealed when encryption is on.
/// Nothing is sent while this device waits for approval, as it has no key to
/// seal with, and plain text goes out only if the user turned encryption off
/// on this device: the server saying it is off isn't enough.
#[command]
#[specta::specta]
pub async fn send_text_via_websocket(
    state: State<'_, WebSocketState>,
    encryption: State<'_, SyncEncryptionState>,
    message: String,
) -> Result<(), String> {
    let frame = outgoing_frame(&encryption, &message)?;

    let mut writer = state.writer.lock().await;
    let writer = writer.as_mut().ok_or("Not connected")?;
    writer
        .send(Message::text(frame))
        .await
        .map_err(|error| error.to_string())
}

/// The frame to send for a clip, or why nothing can be sent yet.
fn outgoing_frame(encryption: &SyncEncryptionState, message: &str) -> Result<String, String> {
    if let Some(key) = encryption.usable_key() {
        let sealed = seal_clip(&key, message).map_err(|error| error.to_string())?;
        return Ok(clip_frame(&sealed, true));
    }
    if encryption.allows_plain_text() {
        return Ok(clip_frame(message, false));
    }
    Err(match encryption.account() {
        AccountEncryption::Unknown => "The encryption setting isn't known yet",
        AccountEncryption::On { .. } => "Waiting for approval to get the sync key",
        AccountEncryption::Off => {
            "Encryption was turned off on another device. Turn it off here too to send clips"
        }
    }
    .into())
}
