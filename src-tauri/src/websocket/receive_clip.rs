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

pub fn receive_missed_clip(app: &AppHandle, clip: SyncedClip) {
    save_clip(app, clip);
}

fn save_clip(app: &AppHandle, clip: SyncedClip) -> Option<String> {
    app.state::<WebSocketState>()
        .remember_clip_time(clip.created_at);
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
    app.state::<PasteSequence>().mark_own_write(content.hash());
    if let Err(error) = content.write_to(&app.state::<ClipboardManager>()).await {
        log::warn!("Couldn't copy a clip from another device: {error}");
    }
}

#[cfg(test)]
mod tests {
    use super::{readable_text, SyncedClip};
    use crate::sync_encryption::sealed_clip::seal_clip;
    use crate::sync_encryption::state::AccountEncryption;
    use crate::sync_encryption::{SyncEncryptionState, SyncKey};

    fn clip(content: &str, encrypted: bool) -> SyncedClip {
        SyncedClip {
            content: content.to_string(),
            encrypted,
            created_at: 1,
            from_device_id: Some("phone".into()),
        }
    }

    fn state_with_key(key: &SyncKey) -> SyncEncryptionState {
        let state = SyncEncryptionState::default();
        state.set_local_key(Some(key.clone()));
        state.set_account(AccountEncryption::On {
            key_id: key.key_id(),
        });
        state
    }

    #[test]
    fn opens_a_clip_sealed_with_the_accounts_key() {
        let key = SyncKey::generate();
        let sealed = seal_clip(&key, "hello").unwrap();

        let text = readable_text(&state_with_key(&key), clip(&sealed, true));

        assert_eq!(text.as_deref(), Some("hello"));
    }

    #[test]
    fn drops_plain_text_the_server_slips_in_while_encryption_is_on() {
        let state = state_with_key(&SyncKey::generate());
        assert_eq!(readable_text(&state, clip("slipped in", false)), None);
    }

    #[test]
    fn takes_plain_text_once_the_user_turned_encryption_off_here() {
        let state = SyncEncryptionState::default();
        state.set_turned_off_here(true);
        state.set_account(AccountEncryption::Off);

        let text = readable_text(&state, clip("hello", false));

        assert_eq!(text.as_deref(), Some("hello"));
    }

    #[test]
    fn drops_a_sealed_clip_while_this_device_waits_for_the_key() {
        let sealed = seal_clip(&SyncKey::generate(), "hello").unwrap();
        let state = SyncEncryptionState::default();
        assert_eq!(readable_text(&state, clip(&sealed, true)), None);
    }
}
