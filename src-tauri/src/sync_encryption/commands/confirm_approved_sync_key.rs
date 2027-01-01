use tauri::{command, AppHandle, Manager};

use crate::sync_encryption::key_storage::save_sync_key;
use crate::sync_encryption::state::SyncEncryptionState;
use crate::sync_encryption::status::SyncEncryptionStatus;

use super::publish_status;

#[command]
#[specta::specta]
pub async fn confirm_approved_sync_key(app: AppHandle) -> Result<SyncEncryptionStatus, String> {
    let state = app.state::<SyncEncryptionState>();
    let key = state
        .unconfirmed_key()
        .ok_or("There is no approved key to confirm")?;
    save_sync_key(&key)
        .await
        .map_err(|error| error.to_string())?;
    state.set_local_key(Some(key));
    state.set_unconfirmed_key(None);
    Ok(publish_status(&app))
}

#[command]
#[specta::specta]
pub fn reject_approved_sync_key(app: AppHandle) -> SyncEncryptionStatus {
    app.state::<SyncEncryptionState>().set_unconfirmed_key(None);
    publish_status(&app)
}
