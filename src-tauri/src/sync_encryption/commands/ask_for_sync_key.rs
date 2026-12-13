use serde::Serialize;
use tauri::{command, AppHandle, Manager};

use crate::sync_encryption::key_storage::save_sync_key;
use crate::sync_encryption::key_transfer::KeyRequestSecret;
use crate::sync_encryption::pairing_code::pairing_code;
use crate::sync_encryption::server_api::SyncServer;
use crate::sync_encryption::state::{AccountEncryption, PendingKeyRequest, SyncEncryptionState};

use super::publish_status;

/// What this device shows while it waits for another device to approve it.
#[derive(Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct WaitingForApproval {
    pub pairing_code: String,
    pub expires_at: f64,
}

#[derive(Serialize, specta::Type)]
#[serde(rename_all = "kebab-case")]
pub enum KeyRequestOutcome {
    Waiting,
    Approved,
    Denied,
    /// Expired, or answered by a request this device no longer waits on.
    Ended,
}

/// Asks the user's other devices for the sync key, with a fresh one-time key
/// pair. Replaces any request this device was already waiting on.
#[command]
#[specta::specta]
pub async fn ask_for_sync_key(
    app: AppHandle,
    server: SyncServer,
    device_name: String,
) -> Result<WaitingForApproval, String> {
    let secret = KeyRequestSecret::generate();
    let public_key = secret.public_key();
    let request = server.create_key_request(&device_name, &public_key).await?;
    app.state::<SyncEncryptionState>()
        .set_pending_request(Some(PendingKeyRequest {
            id: request.id,
            secret,
        }));
    Ok(WaitingForApproval {
        pairing_code: pairing_code(&public_key).map_err(|error| error.to_string())?,
        expires_at: request.expires_at,
    })
}

/// Checks whether the request was answered. On approval the key is opened,
/// checked against the account's key id and saved in the keyring.
#[command]
#[specta::specta]
pub async fn check_sync_key_request(
    app: AppHandle,
    server: SyncServer,
) -> Result<KeyRequestOutcome, String> {
    let state = app.state::<SyncEncryptionState>();
    let Some(pending) = state.take_pending_request() else {
        return Ok(KeyRequestOutcome::Ended);
    };
    let Some(answer) = server.take_key_request_answer(&pending.id).await? else {
        return Ok(KeyRequestOutcome::Ended);
    };
    match (answer.status.as_str(), answer.sealed_key) {
        ("approved", Some(sealed_key)) => {
            let key = pending
                .secret
                .open_sealed_key(&sealed_key)
                .map_err(|error| error.to_string())?;
            let account_key_id = server.account_key_id().await?;
            if account_key_id.as_deref() != Some(key.key_id().as_str()) {
                return Err("The key sent doesn't match this account's key".into());
            }
            save_sync_key(&key).map_err(|error| error.to_string())?;
            state.set_account(AccountEncryption::On {
                key_id: key.key_id(),
            });
            state.set_local_key(Some(key));
            publish_status(&app);
            Ok(KeyRequestOutcome::Approved)
        }
        ("denied", _) => Ok(KeyRequestOutcome::Denied),
        _ => {
            state.set_pending_request(Some(pending));
            Ok(KeyRequestOutcome::Waiting)
        }
    }
}
