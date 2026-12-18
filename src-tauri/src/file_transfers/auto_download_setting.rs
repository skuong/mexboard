use serde_json::Value;
use tauri::AppHandle;
use tauri_plugin_store::StoreExt;

use crate::settings;

/// Shared with the window's files setting (file-transfer-settings-store.ts).
const STORE_KEY: &str = "fileTransfersAutoDownloadSmall";

/// Whether small files are downloaded as soon as they're offered. On unless
/// the user turned it off.
pub fn downloads_small_files(app: &AppHandle) -> bool {
    let Ok(store) = app.store(settings::file_name()) else {
        return true;
    };
    !matches!(store.get(STORE_KEY), Some(Value::Bool(false)))
}
