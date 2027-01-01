use tokio::sync::{Mutex, MutexGuard};

use super::api::SharedDecksApi;
use super::api_types::SharingKeyUpload;
use super::sharing_key::SharingKeyPair;
use crate::sync_encryption::server_api::SyncServer;
use crate::sync_encryption::SyncKey;

static SHARING_KEY: Mutex<()> = Mutex::const_new(());

pub async fn pause_sharing() -> MutexGuard<'static, ()> {
    SHARING_KEY.lock().await
}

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
