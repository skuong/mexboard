use tauri::{AppHandle, Emitter, Manager};

use super::protocol::SyncedClip;
use super::WebSocketState;
use crate::clipboard::history_item::HistoryContent;
use crate::clipboard::{record_copied_text, ClipboardManager};
use crate::database::Database;
use crate::paste_sequence::PasteSequence;
use crate::settings_registry::{self, SettingKey};
use crate::sync_encryption::sealed_clip::open_clip;
use crate::sync_encryption::SyncEncryptionState;

pub async fn receive_new_clip(app: &AppHandle, clip: SyncedClip) {
    let Some(text) = save_clip(app, clip) else {
        return;
    };
    if settings_registry::is_on(app, SettingKey::CopyReceivedClips) {
        copy_received_text(app, text).await;
    }
}

pub fn receive_missed_clips(app: &AppHandle, clips: Vec<SyncedClip>) {
    for clip in clips {
        save_clip(app, clip);
    }
}

fn save_clip(app: &AppHandle, clip: SyncedClip) -> Option<String> {
    app.state::<WebSocketState>()
        .note_clip_received_at(clip.created_at);
    let text = readable_text(&app.state::<SyncEncryptionState>(), clip)?;
    if let Err(error) = record_copied_text(text.clone(), &app.state::<Database>()) {
        log::error!("Failed to save text received from the server: {error}");
        return None;
    }
    let _ = app.emit_to("main", "ws::new-clipboard", ());
    Some(text)
}

fn readable_text(encryption: &SyncEncryptionState, clip: SyncedClip) -> Option<String> {
    if !clip.encrypted {
        if encryption.allows_plain_text() {
            return Some(clip.content);
        }
        log::warn!("Dropped a plain-text clip: encryption wasn't turned off here");
        return None;
    }
    let Some(key) = encryption.usable_key() else {
        log::debug!("Dropped a sealed clip: this device has no key yet");
        return None;
    };
    open_clip(&key, &clip.content)
        .inspect_err(|error| log::warn!("Dropped a synced clip: {error}"))
        .ok()
}

async fn copy_received_text(app: &AppHandle, text: String) {
    let content = HistoryContent::Text(text);
    app.state::<PasteSequence>().mark_written(content.hash());
    if let Err(error) = content.write_to(&app.state::<ClipboardManager>()).await {
        log::warn!("Couldn't copy a clip from another device: {error}");
    }
}
