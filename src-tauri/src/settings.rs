use tauri::AppHandle;
use tauri_plugin_store::StoreExt;

pub fn file_name() -> String {
    std::env::var("VITE_SETTINGS_FILE_NAME").unwrap_or_else(|_| "settings.json".to_string())
}

pub fn is_saved_as_on(app: &AppHandle, field: &str) -> bool {
    app.store(file_name())
        .ok()
        .and_then(|store| store.get(field))
        .and_then(|value| value.as_bool())
        .unwrap_or(false)
}
