use crate::clipboard::copied_files::{copied_files_hash, should_record};
use crate::clipboard::{
    record_copied_files, record_copied_image, record_copied_text, ClipboardManager, Recorded,
};
use crate::crypto;
use crate::database::{self, Database};
use crate::paste_sequence::{Observed, PasteSequence};
use crate::sync_encryption::SyncEncryptionState;
use crate::websocket::{send_text_via_websocket, WebSocketState};
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::Duration;
use tauri::{AppHandle, Manager};
use tokio::time::{interval, MissedTickBehavior};

const POLL_INTERVAL: Duration = Duration::from_millis(500);

/// Whether the clipboard is being watched. Toggled by `set_monitoring`.
pub struct MonitorState {
    pub is_monitoring: AtomicBool,
}

impl Default for MonitorState {
    fn default() -> Self {
        Self {
            is_monitoring: AtomicBool::new(true),
        }
    }
}

/// Polls the system clipboard and records anything new in the history.
pub fn start(app: &AppHandle) {
    let app = app.clone();
    tauri::async_runtime::spawn(async move {
        let mut poll_timer = interval(POLL_INTERVAL);
        // After a slow read, carry on at the normal pace instead of catching up.
        poll_timer.set_missed_tick_behavior(MissedTickBehavior::Delay);
        loop {
            // Wait on every iteration, paused or not, so pausing doesn't spin.
            poll_timer.tick().await;
            if app
                .state::<MonitorState>()
                .is_monitoring
                .load(Ordering::Relaxed)
            {
                poll_once(&app).await;
            }
        }
    });
}

async fn poll_once(app: &AppHandle) {
    let clipboard = app.state::<ClipboardManager>();
    let database = app.state::<Database>();

    // Copied files come first: a file manager also offers their paths as text.
    match clipboard.read_file_list().await {
        Ok(Some(paths)) => return record_files(app, &database, &paths),
        Ok(None) => {}
        Err(error) => log::debug!("{error}"),
    }

    match clipboard.read_text().await {
        Ok(Some(text)) if is_own_write(app, text.as_bytes()) => {}
        Ok(Some(text)) => {
            if let Err(error) = record_and_share_text(app, text).await {
                log::error!("Failed to save copied text: {error}");
            }
        }
        Ok(None) => match clipboard.read_image().await {
            Ok(Some(image)) if is_own_write(app, &image.rgba) => {}
            Ok(Some(image)) => {
                if let Err(error) = record_copied_image(image, &database) {
                    log::error!("Failed to save copied image: {error}");
                }
            }
            Ok(None) => {}
            Err(error) => log::warn!("{error}"),
        },
        Err(error) => log::warn!("{error}"),
    }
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
fn record_files(app: &AppHandle, database: &Database, paths: &[std::path::PathBuf]) {
    let hash = *copied_files_hash(paths).as_bytes();
    if !should_record(paths) || is_own_write_of(app, hash) {
        return;
    }
    if let Err(error) = record_copied_files(paths, database) {
        log::error!("Failed to save copied files: {error}");
    }
}

/// Whether "paste history in order" put this content on the clipboard. Its
/// items stay where they are in the history, so the next press still pastes
/// the next older one. Anything else ends the run.
fn is_own_write(app: &AppHandle, content: &[u8]) -> bool {
    is_own_write_of(app, *crypto::hash_bytes::hash(content).as_bytes())
}

fn is_own_write_of(app: &AppHandle, hash: [u8; 32]) -> bool {
    app.state::<PasteSequence>().observe(hash) == Observed::OwnWrite
}
