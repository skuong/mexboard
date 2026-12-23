use super::change_saving::set_status;
use super::{MonitorState, SavingStatus};
use crate::clipboard::copied_files::{copied_files_hash, should_record};
use crate::clipboard::secret_mark::clipboard_has_secret_mark;
use crate::clipboard::{
    record_copied_files, record_copied_image, record_copied_text, ClipboardManager, Recorded,
};
use crate::control_server::notify_history_changed;
use crate::crypto;
use crate::database::{self, Database};
use crate::paste_sequence::{Observed, PasteSequence};
use crate::settings_registry::{self, SettingKey};
use crate::sync_encryption::SyncEncryptionState;
use crate::websocket::{send_text_via_websocket, WebSocketState};
use tauri::{AppHandle, Manager};

#[derive(PartialEq, Eq)]
pub enum ReadOutcome {
    Finished,
    Failed,
}

pub async fn record_clipboard_contents(app: &AppHandle) -> ReadOutcome {
    if is_marked_password(app) {
        // Neither saved nor sent to other devices. Its text isn't even read.
        log::info!("Left out a copy that its app marked as a password");
        // It's the copy "Skip the next copy" was most likely asked for.
        skips_this_copy(app);
        return ReadOutcome::Finished;
    }

    let clipboard = app.state::<ClipboardManager>();
    let database = app.state::<Database>();

    // Copied files come first: a file manager also offers their paths as text.
    match clipboard.read_file_list().await {
        Ok(Some(paths)) => {
            if record_new_files(app, &database, &paths).is_some() {
                notify_history_changed(app);
            }
            return ReadOutcome::Finished;
        }
        Ok(None) => {}
        Err(error) => log::debug!("{error}"),
    }

    match clipboard.read_text().await {
        Ok(Some(text)) if !is_new_content(app, text.as_bytes()) || skips_this_copy(app) => {}
        Ok(Some(text)) => match record_and_share_text(app, text).await {
            Ok(_) => notify_history_changed(app),
            Err(error) => log::error!("Failed to save copied text: {error}"),
        },
        Ok(None) => match clipboard.read_image().await {
            Ok(Some(image)) if !is_new_content(app, &image.rgba) || skips_this_copy(app) => {}
            Ok(Some(image)) => match record_copied_image(image, &database) {
                Ok(_) => notify_history_changed(app),
                Err(error) => log::error!("Failed to save copied image: {error}"),
            },
            Ok(None) => {}
            Err(error) => {
                log::warn!("{error}");
                return ReadOutcome::Failed;
            }
        },
        Err(error) => {
            log::warn!("{error}");
            return ReadOutcome::Failed;
        }
    }
    ReadOutcome::Finished
}

fn is_marked_password(app: &AppHandle) -> bool {
    settings_registry::is_on(app, SettingKey::SkipMarkedPasswords) && clipboard_has_secret_mark()
}

/// Uses up "Skip the next copy" on this new copy, if it was asked for.
fn skips_this_copy(app: &AppHandle) -> bool {
    let is_skipping = app.state::<MonitorState>().status() == SavingStatus::SkippingNextCopy;
    if is_skipping {
        log::info!("Left out the copy that \"Skip the next copy\" was asked for");
        set_status(app, SavingStatus::Saving);
    }
    is_skipping
}

/// Saves copied text in the history and, when it's new, sends it to the
/// user's other devices. Re-copies aren't sent: the other side has them.
pub async fn record_and_share_text(app: &AppHandle, text: String) -> database::Result<Recorded> {
    let recorded = record_copied_text(text.clone(), &app.state::<Database>())?;
    if recorded == Recorded::Added {
        let sent = send_text_via_websocket(
            app.state::<WebSocketState>(),
            app.state::<SyncEncryptionState>(),
            text,
        )
        .await;
        if let Err(error) = sent {
            log::debug!("Did not share copied text: {error}");
        }
    }
    Ok(recorded)
}

/// Copied files stay on this computer: only their paths are kept, and they
/// aren't synced. "Send to" on the clip sends the files themselves.
fn record_new_files(
    app: &AppHandle,
    database: &Database,
    paths: &[std::path::PathBuf],
) -> Option<Recorded> {
    let hash = *copied_files_hash(paths).as_bytes();
    if !should_record(paths) || !is_new_content_hash(app, hash) || skips_this_copy(app) {
        return None;
    }
    record_copied_files(paths, database)
        .inspect_err(|error| log::error!("Failed to save copied files: {error}"))
        .ok()
}

/// Whether the clipboard holds something to record: content that changed
/// since the last read and that "paste history in order" didn't put there.
/// That feature's items stay where they are in the history, so the next press
/// still pastes the next older one.
fn is_new_content(app: &AppHandle, content: &[u8]) -> bool {
    is_new_content_hash(app, *crypto::hash_bytes::hash(content).as_bytes())
}

fn is_new_content_hash(app: &AppHandle, hash: [u8; 32]) -> bool {
    app.state::<PasteSequence>().observe(hash) == Observed::Changed
}
