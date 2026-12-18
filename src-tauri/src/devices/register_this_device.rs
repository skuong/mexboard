use reqwest::Method;
use tauri::{command, AppHandle, Manager};

use super::registration::registration_body;
use crate::sync_encryption::device_name::this_device_name;
use crate::sync_encryption::server_api::SyncServer;
use crate::sync_encryption::SyncEncryptionState;
use crate::websocket::sync_device_id;

/// Adds this computer to the account's device list, or updates its entry,
/// with its name and the sync key it holds. Run after connecting and whenever
/// the encryption status changes.
#[command]
#[specta::specta]
pub async fn register_this_device(app: AppHandle, server: SyncServer) -> Result<(), String> {
    let device_id = sync_device_id(&app)?;
    let body = registration_body(&this_device_name(), &app.state::<SyncEncryptionState>());
    let path = format!("/api/devices/{device_id}");
    let (status, _) = server
        .call::<serde_json::Value>(Method::PUT, &path, Some(body))
        .await?;
    if !status.is_success() {
        return Err(format!(
            "Could not add this computer to your devices ({status})"
        ));
    }
    Ok(())
}
