use tauri::{AppHandle, Emitter, Manager};

use super::account_key_id::record_account_key_id;
use super::commands::publish_status;
use super::key_storage::{delete_sync_key, load_sync_key, load_turned_off_here, save_sync_key};
use super::server_api::SyncServer;
use super::{SyncEncryptionState, SyncKey};

pub async fn prepare_sync_encryption(app: &AppHandle, server: &SyncServer) -> Result<(), String> {
    let state = app.state::<SyncEncryptionState>();
    let stored_key = load_sync_key().await.map_err(|error| error.to_string())?;
    let had_stored_key = stored_key.is_some();
    state.set_local_key(stored_key);
    state.set_turned_off_here(
        load_turned_off_here()
            .await
            .map_err(|error| error.to_string())?,
    );
    let mut account_key_id = server.account_key_id().await?;

    if !had_stored_key && !state.turned_off_here() && account_key_id.is_none() {
        let new_key = SyncKey::generate();
        save_sync_key(&new_key)
            .await
            .map_err(|error| error.to_string())?;
        let key_id = server.turn_on_encryption_if_off(&new_key.key_id()).await?;
        if key_id == new_key.key_id() {
            state.set_local_key(Some(new_key));
            let _ = app.emit("sync-encryption::turned-on-here", ());
        } else {
            delete_sync_key().await.map_err(|error| error.to_string())?;
        }
        account_key_id = Some(key_id);
    }

    record_account_key_id(&state, account_key_id)
        .await
        .map_err(|error| error.to_string())?;
    publish_status(app);
    Ok(())
}
