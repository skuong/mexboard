use chacha20poly1305::aead::{rand_core::RngCore, OsRng};
use serde_json::Value;
use tauri::AppHandle;
use tauri_plugin_store::StoreExt;

use crate::settings;
use crate::sync_encryption::base64url;

const STORE_KEY: &str = "syncDeviceId";

/// A random id for this install, kept in the settings store. The server uses
/// it to tell this device's clips and connection apart from the others.
pub fn sync_device_id(app: &AppHandle) -> Result<String, String> {
    let store = app
        .store(settings::file_name())
        .map_err(|error| error.to_string())?;
    if let Some(Value::String(id)) = store.get(STORE_KEY) {
        return Ok(id);
    }
    let mut bytes = [0u8; 16];
    OsRng.fill_bytes(&mut bytes);
    let id = format!("desktop-{}", base64url::encode(&bytes));
    store.set(STORE_KEY, Value::String(id.clone()));
    Ok(id)
}
