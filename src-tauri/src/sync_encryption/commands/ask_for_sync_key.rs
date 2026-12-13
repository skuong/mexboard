use serde::Serialize;
use tauri::{command, AppHandle, Manager};

use crate::sync_encryption::device_name::this_device_name;
use crate::sync_encryption::key_transfer::KeyRequestSecret;
use crate::sync_encryption::pairing_code::pairing_code;
use crate::sync_encryption::server_api::SyncServer;
use crate::sync_encryption::state::{PendingKeyRequest, SyncEncryptionState};

/// What this device shows while it waits for another device to approve it.
#[derive(Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct WaitingForApproval {
    pub pairing_code: String,
    pub expires_at: f64,
}

/// Asks the user's other devices for the sync key, with a fresh one-time key
/// pair. Replaces any request this device was already waiting on, here and
/// on the server, which closes the old one when the same sign-in asks again.
#[command]
#[specta::specta]
pub async fn ask_for_sync_key(
    app: AppHandle,
    server: SyncServer,
) -> Result<WaitingForApproval, String> {
    let secret = KeyRequestSecret::generate();
    let public_key = secret.public_key();
    let code = pairing_code(&public_key).map_err(|error| error.to_string())?;
    let request = server
        .create_key_request(&this_device_name(), &public_key)
        .await?;
    app.state::<SyncEncryptionState>()
        .set_pending_request(Some(PendingKeyRequest {
            id: request.id,
            secret,
            pairing_code: code.clone(),
            expires_at: request.expires_at,
        }));
    Ok(WaitingForApproval {
        pairing_code: code,
        expires_at: request.expires_at,
    })
}
