use tauri::{AppHandle, Emitter, Manager};

use super::daily_limit_notice::DAILY_LIMIT_REASON;
use super::protocol::ServerMessage;
use super::receive_backlog::receive_backlog;
use super::receive_clip::receive_new_clip;
use super::WebSocketState;
use crate::file_transfers::{handle_file_message, FileMessage};
use crate::relay::receive_relay;
use crate::sync_encryption::account_key_id::record_account_key_id;
use crate::sync_encryption::commands::{publish_status, KeyRequestPrompt};
use crate::sync_encryption::state::SyncEncryptionState;

pub async fn handle_server_message(app: &AppHandle, frame: &str) {
    if let Ok(message) = serde_json::from_str::<FileMessage>(frame) {
        return handle_file_message(app, message);
    }
    let Ok(message) = serde_json::from_str::<ServerMessage>(frame) else {
        log::debug!("Ignored a message from the sync server it didn't recognize");
        return;
    };
    match message {
        ServerMessage::Clip { clip } => receive_new_clip(app, clip).await,
        ServerMessage::Backlog { clips } => receive_backlog(app, clips),
        ServerMessage::Encryption { key_id } => {
            let state = app.state::<SyncEncryptionState>();
            if let Err(error) = record_account_key_id(&state, key_id).await {
                log::error!("Failed to record the account's encryption setting: {error}");
            }
            publish_status(app);
        }
        ServerMessage::ClipRejected { reason } if reason == DAILY_LIMIT_REASON => {
            app.state::<WebSocketState>()
                .daily_limit_notice
                .show_once_a_day(app);
        }
        ServerMessage::ClipRejected { reason } => {
            let _ = app.emit("sync-encryption::clip-rejected", reason);
        }
        ServerMessage::KeyRequest { request } => {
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
        ServerMessage::DeviceRemoved { reason } => {
            let _ = app.emit("sync::device-removed", reason);
        }
    }
}
