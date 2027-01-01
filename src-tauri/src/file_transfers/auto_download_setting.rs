use serde_json::Value;
use tauri::AppHandle;
use tauri_plugin_store::StoreExt;

use crate::settings;

const STORE_KEY: &str = "fileTransfersAutoDownloadSmall";

pub fn downloads_small_files(app: &AppHandle) -> bool {
    let Ok(store) = app.store(settings::file_name()) else {
        return true;
    };
    !matches!(store.get(STORE_KEY), Some(Value::Bool(false)))
}
