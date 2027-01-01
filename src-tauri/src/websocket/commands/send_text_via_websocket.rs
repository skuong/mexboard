use crate::sync_encryption::sealed_clip::seal_clip;
use crate::sync_encryption::state::{AccountEncryption, SyncEncryptionState};
use crate::websocket::protocol::clip_frame;
use crate::websocket::WebSocketState;
use tauri::{command, State};

#[command]
#[specta::specta]
pub async fn send_text_via_websocket(
    state: State<'_, WebSocketState>,
    encryption: State<'_, SyncEncryptionState>,
    message: String,
) -> Result<(), String> {
    let frame = outgoing_frame(&encryption, &message)?;
    state.send_frame(frame).await
}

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
