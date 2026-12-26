use tokio::sync::{Mutex, MutexGuard};

use super::api::SharedDecksApi;
use super::api_types::SharingKeyUpload;
use super::sharing_key::SharingKeyPair;
use crate::sync_encryption::server_api::SyncServer;
use crate::sync_encryption::SyncKey;

static SHARING_KEY: Mutex<()> = Mutex::const_new(());

/// Keeps sharing from reading the account's sharing key while the sync key is
/// replaced. It would find the key sealed with the old one and make another,
/// and slides shared with the first would stay locked for good.
pub async fn pause_sharing() -> MutexGuard<'static, ()> {
    SHARING_KEY.lock().await
}

/// Seals the account's sharing key with its new sync key, so slides shared by
/// and with the account still open. Does nothing when the old sync key isn't
/// the one the sharing key was sealed with.
pub async fn reseal_sharing_key(
    server: &SyncServer,
    old_sync_key: &SyncKey,
    new_sync_key: &SyncKey,
) -> Result<(), String> {
    let api = SharedDecksApi { server };
    let Some(stored) = api.own_sharing_key().await? else {
        return Ok(());
    };
    if stored.sync_key_id != old_sync_key.key_id() {
        return Ok(());
    }
    let pair = SharingKeyPair::open_sealed(old_sync_key, &stored.sealed_private_key)
        .map_err(|error| error.to_string())?;
    api.save_sharing_key(&SharingKeyUpload::new(&pair, new_sync_key))
        .await
}
