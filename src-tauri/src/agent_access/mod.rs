pub mod activity;
pub mod commands;

use tauri::AppHandle;
use tauri_plugin_store::StoreExt;

const ALLOWED_FIELD: &str = "agentsAllowed";

pub fn is_allowed(app: &AppHandle) -> bool {
    app.store(crate::settings::file_name())
        .ok()
        .and_then(|store| store.get(ALLOWED_FIELD))
        .and_then(|value| value.as_bool())
        .unwrap_or(false)
}
