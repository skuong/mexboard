//! What every sharing command needs: the server, and this account's sharing
//! key pair, made on first use.

use tauri::{AppHandle, Manager};

use super::api::SharedDecksApi;
use super::api_types::SharingKeyUpload;
use super::sharing_key::SharingKeyPair;
use crate::sync_encryption::server_api::SyncServer;
use crate::sync_encryption::{SyncEncryptionState, SyncKey};

pub const NEEDS_ENCRYPTION: &str =
    "Sharing needs end-to-end encryption. Turn it on in Settings, under Cloud, and connect sync.";

pub struct SharingContext<'a> {
    pub api: SharedDecksApi<'a>,
    pub key_pair: SharingKeyPair,
}

impl<'a> SharingContext<'a> {
    /// Opens the account's sharing key, or makes one when the account has
    /// none yet or the sync key that sealed it was replaced.
    pub async fn start(app: &AppHandle, server: &'a SyncServer) -> Result<Self, String> {
        let sync_key = app
            .state::<SyncEncryptionState>()
            .usable_key()
            .ok_or_else(|| NEEDS_ENCRYPTION.to_owned())?;
        Self::with_sync_key(server, &sync_key).await
    }

    pub async fn with_sync_key(server: &'a SyncServer, sync_key: &SyncKey) -> Result<Self, String> {
        let api = SharedDecksApi { server };
        let key_pair = open_or_make_key_pair(&api, sync_key).await?;
        Ok(Self { api, key_pair })
    }
}

async fn open_or_make_key_pair(
    api: &SharedDecksApi<'_>,
    sync_key: &SyncKey,
) -> Result<SharingKeyPair, String> {
    if let Some(stored) = api.own_sharing_key().await? {
        if stored.sync_key_id == sync_key.key_id() {
            match SharingKeyPair::open_sealed(sync_key, &stored.sealed_private_key) {
                Ok(pair) if pair.key_id() == stored.key_id => return Ok(pair),
                _ => log::warn!("The stored sharing key could not be opened; making a new one"),
            }
        }
    }
    let pair = SharingKeyPair::generate();
    let upload = SharingKeyUpload {
        public_key: pair.public_key(),
        sealed_private_key: pair.seal_private_key(sync_key),
        key_id: pair.key_id(),
        sync_key_id: sync_key.key_id(),
    };
    api.save_sharing_key(&upload).await?;
    Ok(pair)
}
