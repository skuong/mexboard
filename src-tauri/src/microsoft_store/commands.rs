#[tauri::command]
#[specta::specta]
pub fn is_microsoft_store_version() -> bool {
    mexboard_protocol::is_microsoft_store_version()
}
