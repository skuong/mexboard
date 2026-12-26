use mexboard_protocol::methods::paste_clips::ClipSeparator;
use tauri::AppHandle;
use tauri_plugin_store::StoreExt;

/// The field in the settings file, shared with the window's separator menu.
const FILE_FIELD: &str = "clipSeparator";

pub fn last_chosen_separator(app: &AppHandle) -> ClipSeparator {
    app.store(crate::settings::file_name())
        .ok()
        .and_then(|settings_file| settings_file.get(FILE_FIELD))
        .and_then(|saved| serde_json::from_value(saved).ok())
        .unwrap_or_default()
}
