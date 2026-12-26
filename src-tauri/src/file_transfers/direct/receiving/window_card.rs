use std::sync::atomic::AtomicBool;
use std::sync::Arc;

use tauri::{AppHandle, Manager};

use super::session::{ReceivingCard, ReceivingEnd};
use crate::file_transfers::publish::publish;
use crate::file_transfers::state::{is_cancelled, FileTransfersState, IncomingEntry};
use crate::file_transfers::views::IncomingStatus;
use crate::sync_encryption::SyncEncryptionState;

pub fn show_end(app: &AppHandle, id: &str, end: ReceivingEnd) {
    let state = app.state::<FileTransfersState>();
    match end {
        ReceivingEnd::Saved(saved_paths) => {
            state.update_incoming(id, |entry| {
                entry.view.status = IncomingStatus::Received;
                entry.view.saved_paths = saved_paths
                    .iter()
                    .map(|path| path.to_string_lossy().into_owned())
                    .collect();
            });
        }
        // The sender now uses the server, whose offer gets a card of its own.
        ReceivingEnd::GivenUp => state.remove_unfinished_direct(id),
    }
    publish(app);
}

fn usable_key_id(app: &AppHandle) -> Option<String> {
    let key = app.state::<SyncEncryptionState>().usable_key()?;
    Some(key.key_id())
}

pub struct WindowCard {
    app: AppHandle,
    id: String,
    key_id_at_start: Option<String>,
    cancelled: Arc<AtomicBool>,
}

impl WindowCard {
    pub fn new(app: &AppHandle, entry: &IncomingEntry) -> Self {
        Self {
            app: app.clone(),
            id: entry.view.id.clone(),
            key_id_at_start: usable_key_id(app),
            cancelled: entry.cancelled.clone(),
        }
    }
}

impl ReceivingCard for WindowCard {
    fn still_wants_files(&self) -> bool {
        !is_cancelled(&self.cancelled)
            && self.key_id_at_start.is_some()
            && usable_key_id(&self.app) == self.key_id_at_start
    }

    fn add_received_bytes(&self, plaintext_bytes: u64) {
        self.app
            .state::<FileTransfersState>()
            .update_incoming(&self.id, |entry| {
                entry.view.received_bytes += plaintext_bytes as f64;
            });
        publish(&self.app);
    }
}
