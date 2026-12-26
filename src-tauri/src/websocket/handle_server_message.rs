use tauri::{AppHandle, Emitter, Manager};

use super::protocol::{ServerMessage, SyncedClip};
use super::WebSocketState;
use crate::clipboard::record_copied_text;
use crate::database::Database;
use crate::file_transfers::{handle_file_message, FileMessage};
use crate::relay::receive_relay;
use crate::sync_encryption::account_key_id::record_account_key_id;
use crate::sync_encryption::commands::{publish_status, KeyRequestPrompt};
use crate::sync_encryption::sealed_clip::open_clip;
use crate::sync_encryption::state::SyncEncryptionState;

/// Awaited message by message, so each one is handled before the next.
/// Only the encryption setting waits, on the keyring.
pub async fn handle_server_message(app: &AppHandle, frame: &str) {
    if let Ok(message) = serde_json::from_str::<FileMessage>(frame) {
        return handle_file_message(app, message);
    }
    let Ok(message) = serde_json::from_str::<ServerMessage>(frame) else {
        log::debug!("Ignored a message from the sync server it didn't recognize");
        return;
    };
    match message {
        ServerMessage::Clip { clip } => save_clip(app, clip),
        ServerMessage::Backlog { clips } => clips.into_iter().for_each(|clip| save_clip(app, clip)),
        ServerMessage::Encryption { key_id } => {
            let state = app.state::<SyncEncryptionState>();
            if let Err(error) = record_account_key_id(&state, key_id).await {
                log::error!("Failed to record the account's encryption setting: {error}");
            }
            publish_status(app);
        }
        ServerMessage::ClipRejected { reason } => {
            let _ = app.emit("sync-encryption::clip-rejected", reason);
        }
        ServerMessage::KeyRequest { request } => {
            // Only a device that holds the key can approve; that also keeps a
            // device from being asked to approve its own request.
            let holds_key = app.state::<SyncEncryptionState>().usable_key().is_some();
            if holds_key {
                if let Some(prompt) = KeyRequestPrompt::from_request(&request) {
                    let _ = app.emit("sync-encryption::key-request", prompt);
                }
            }
        }
        ServerMessage::KeyRequestClosed { id } => {
            let _ = app.emit("sync-encryption::key-request-closed", id);
        }
        ServerMessage::Relay {
            from_device_id,
            payload,
        } => receive_relay(app, from_device_id, &payload),
        ServerMessage::SharedDecksChanged => {
            let _ = app.emit("shared-decks::changed", ());
        }
        ServerMessage::DeviceRemoved => {
            let _ = app.emit("sync::device-removed", ());
        }
    }
}

/// Saves a clip from another device to the history. A sealed clip is opened
/// first. One that doesn't open is dropped, and so is plain text unless the
/// user turned encryption off here, so the server can't slip text onto this
/// device.
fn save_clip(app: &AppHandle, clip: SyncedClip) {
    app.state::<WebSocketState>()
        .note_clip_received_at(clip.created_at);
    let encryption = app.state::<SyncEncryptionState>();
    let text = match (clip.encrypted, encryption.usable_key()) {
        (true, Some(key)) => match open_clip(&key, &clip.content) {
            Ok(text) => text,
            Err(error) => return log::warn!("Dropped a synced clip: {error}"),
        },
        (true, None) => return log::debug!("Dropped a sealed clip: this device has no key yet"),
        (false, _) if !encryption.allows_plain_text() => {
            return log::warn!("Dropped a plain-text clip: encryption wasn't turned off here");
        }
        (false, _) => clip.content,
    };
    if let Err(error) = record_copied_text(text.clone(), &app.state::<Database>()) {
        log::error!("Failed to save text received from the server: {error}");
    }
    let _ = app.emit_to("main", "ws::new-clipboard", text);
}
