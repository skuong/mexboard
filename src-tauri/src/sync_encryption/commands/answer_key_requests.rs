use serde::Serialize;
use tauri::{command, State};

use crate::sync_encryption::key_transfer::seal_key_for;
use crate::sync_encryption::pairing_code::pairing_code;
use crate::sync_encryption::server_api::{KeyRequest, SyncServer};
use crate::sync_encryption::state::SyncEncryptionState;

/// A new device asking for the key, as this device shows it for approval.
#[derive(Clone, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct KeyRequestPrompt {
    pub id: String,
    pub device_name: String,
    pub pairing_code: String,
    pub expires_at: f64,
}

impl KeyRequestPrompt {
    pub fn from_request(request: &KeyRequest) -> Option<Self> {
        Some(Self {
            id: request.id.clone(),
            device_name: request.device_name.clone(),
            pairing_code: pairing_code(&request.public_key).ok()?,
            expires_at: request.expires_at,
        })
    }
}

#[command]
#[specta::specta]
pub async fn list_sync_key_requests(
    state: State<'_, SyncEncryptionState>,
    server: SyncServer,
) -> Result<Vec<KeyRequestPrompt>, String> {
    // Only a device that holds the key can approve, so others show nothing.
    if state.usable_key().is_none() {
        return Ok(Vec::new());
    }
    let requests = server.list_key_requests().await?;
    Ok(requests
        .iter()
        .filter_map(KeyRequestPrompt::from_request)
        .collect())
}

/// Seals this device's key to the requesting device's public key. The request
/// is fetched again, and its code must still be the one the user compared, so
/// the server can't swap the public key between showing and approving.
#[command]
#[specta::specta]
pub async fn approve_sync_key_request(
    state: State<'_, SyncEncryptionState>,
    server: SyncServer,
    request_id: String,
    pairing_code_shown: String,
) -> Result<(), String> {
    let key = state
        .usable_key()
        .ok_or("This device doesn't have the key")?;
    let requests = server.list_key_requests().await?;
    let request = requests
        .iter()
        .find(|request| request.id == request_id)
        .ok_or("That request has expired or was already answered")?;
    if pairing_code(&request.public_key).ok() != Some(pairing_code_shown) {
        return Err("The request changed after you saw its code, so it wasn't approved".into());
    }
    let sealed_key = seal_key_for(&request.public_key, &key).map_err(|error| error.to_string())?;
    server.approve_key_request(&request_id, &sealed_key).await
}

#[command]
#[specta::specta]
pub async fn deny_sync_key_request(server: SyncServer, request_id: String) -> Result<(), String> {
    server.deny_key_request(&request_id).await
}
