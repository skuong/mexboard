//! Tauri commands for end-to-end encryption, called by the settings screens.

pub mod answer_key_requests;
pub mod ask_for_sync_key;
pub mod check_sync_key_request;
pub mod confirm_approved_sync_key;
pub mod current_sync_key_request;
pub mod manage_sync_encryption;
pub mod prepare_sync_encryption;

pub use answer_key_requests::*;
pub use ask_for_sync_key::*;
pub use check_sync_key_request::*;
pub use confirm_approved_sync_key::*;
pub use current_sync_key_request::*;
pub use manage_sync_encryption::*;
pub use prepare_sync_encryption::*;

use tauri::{AppHandle, Emitter, Manager};

use super::state::SyncEncryptionState;
use super::status::SyncEncryptionStatus;

/// Tells the window the encryption status changed, and returns it.
pub(crate) fn publish_status(app: &AppHandle) -> SyncEncryptionStatus {
    let status = SyncEncryptionStatus::of(&app.state::<SyncEncryptionState>());
    let _ = app.emit("sync-encryption::status-changed", status.clone());
    status
}
