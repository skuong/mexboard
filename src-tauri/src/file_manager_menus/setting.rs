use serde_json::Value;
use tauri::AppHandle;
use tauri_plugin_store::StoreExt;

use crate::settings;

const STORE_KEY: &str = "fileManagerSendToDevice";

/// Whether file managers' menus offer "Send to device". On unless the user
/// turned it off.
pub fn is_on(app: &AppHandle) -> bool {
    let Ok(store) = app.store(settings::file_name()) else {
        return true;
    };
    !matches!(store.get(STORE_KEY), Some(Value::Bool(false)))
}

pub fn set(app: &AppHandle, is_on: bool) -> Result<(), String> {
    let store = app
        .store(settings::file_name())
        .map_err(|error| error.to_string())?;
    store.set(STORE_KEY, is_on);
    store.save().map_err(|error| error.to_string())
}
