use reqwest::Method;
use serde_json::json;
use tauri::{command, AppHandle, Manager, State};

use crate::shared_decks::reseal_sharing_key::{pause_sharing, reseal_sharing_key};
use crate::sync_encryption::account_key_id::record_account_key_id;
use crate::sync_encryption::key_storage::{save_sync_key, save_turned_off_here};
use crate::sync_encryption::server_api::SyncServer;
use crate::sync_encryption::state::{AccountEncryption, SyncEncryptionState};
use crate::sync_encryption::status::SyncEncryptionStatus;
use crate::sync_encryption::SyncKey;

use super::publish_status;

#[command]
#[specta::specta]
pub fn get_sync_encryption_status(state: State<'_, SyncEncryptionState>) -> SyncEncryptionStatus {
    SyncEncryptionStatus::of(&state)
}

/// Starts over with a new key, for when no device with the old one is left,
/// or one was lost. Every other device then needs approval again.
#[command]
#[specta::specta]
pub async fn reset_sync_key(
    app: AppHandle,
    server: SyncServer,
) -> Result<SyncEncryptionStatus, String> {
    let key = SyncKey::generate();
    save_sync_key(&key)
        .await
        .map_err(|error| error.to_string())?;
    let body = Some(json!({ "keyId": key.key_id() }));
    let (status, _) = server
        .call::<serde_json::Value>(Method::PUT, "/api/sync-encryption", body)
        .await?;
    if !status.is_success() {
        return Err(format!("Could not reset the key ({status})"));
    }
    let state = app.state::<SyncEncryptionState>();
    let old_key = state.local_key();
    let _sharing_pause = pause_sharing().await;
    record_account_key_id(&state, Some(key.key_id()))
        .await
        .map_err(|error| error.to_string())?;
    state.set_unconfirmed_key(None);
    state.set_local_key(Some(key.clone()));
    let encryption_status = publish_status(&app);
    if let Some(old_key) = old_key {
        reseal_sharing_key(&server, &old_key, &key)
            .await
            .unwrap_or_else(|error| log::error!("Could not keep the sharing key: {error}"));
    }
    Ok(encryption_status)
}

/// Turns encryption off for the account, or, when another device already did,
/// agrees to it on this one. Only after this does this device send plain text.
/// The key stays in the keyring, and the choice is kept there too, so the next
/// start doesn't turn encryption back on.
#[command]
#[specta::specta]
pub async fn turn_off_sync_encryption(
    app: AppHandle,
    server: SyncServer,
) -> Result<SyncEncryptionStatus, String> {
    let (status, _) = server
        .call::<serde_json::Value>(Method::DELETE, "/api/sync-encryption", None)
        .await?;
    if !status.is_success() {
        return Err(format!("Could not turn off encryption ({status})"));
    }
    save_turned_off_here(true)
        .await
        .map_err(|error| error.to_string())?;
    let state = app.state::<SyncEncryptionState>();
    state.set_turned_off_here(true);
    state.set_account(AccountEncryption::Off);
    Ok(publish_status(&app))
}
