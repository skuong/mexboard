use tauri::{AppHandle, Emitter, Manager};

use super::protocol::{ServerMessage, SyncedClip};
use super::WebSocketState;
use crate::clipboard::record_copied_text;
use crate::database::Database;
use crate::sync_encryption::commands::{publish_status, KeyRequestPrompt};
use crate::sync_encryption::sealed_clip::open_clip;
use crate::sync_encryption::state::{AccountEncryption, SyncEncryptionState};

pub fn handle_server_message(app: &AppHandle, frame: &str) {
    let Ok(message) = serde_json::from_str::<ServerMessage>(frame) else {
        log::debug!("Ignored a message from the sync server it didn't recognize");
        return;
    };
    match message {
        ServerMessage::Clip { clip } => save_clip(app, clip),
        ServerMessage::Backlog { clips } => clips.into_iter().for_each(|clip| save_clip(app, clip)),
        ServerMessage::Encryption { key_id } => {
            let account = key_id.map_or(AccountEncryption::Off, |key_id| AccountEncryption::On {
                key_id,
            });
            app.state::<SyncEncryptionState>().set_account(account);
            publish_status(app);
        }
        ServerMessage::ClipRejected { reason } => {
            let _ = app.emit("sync-encryption::clip-rejected", reason);
        }
        ServerMessage::KeyRequest { request } => {
            // Only a device that holds the key can approve; that also keeps a
            // device from being asked to approve its own request.
            let holds_key = app.state::<SyncEncryptionState>().usable_key().is_some();
            if let Some(prompt) = holds_key
                .then(|| KeyRequestPrompt::from_request(&request))
                .flatten()
            {
                let _ = app.emit("sync-encryption::key-request", prompt);
            }
        }
        ServerMessage::KeyRequestClosed { id } => {
            let _ = app.emit("sync-encryption::key-request-closed", id);
        }
    }
}

/// Saves a clip from another device to the history. A sealed clip is opened
/// first; one that doesn't open, or plain text while encryption is on, is
/// dropped, so the server can't slip text onto this device.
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
        (false, _) if encryption.account() != AccountEncryption::Off => {
            return log::warn!("Dropped a plain-text clip while encryption is on");
        }
        (false, _) => clip.content,
    };
    if let Err(error) = record_copied_text(text.clone(), &app.state::<Database>()) {
        log::error!("Failed to save text received from the server: {error}");
    }
    let _ = app.emit_to("main", "ws::new-clipboard", text);
}
