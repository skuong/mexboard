use tauri::{command, AppHandle};

#[command]
#[specta::specta]
pub fn file_manager_menu_is_on(app: AppHandle) -> bool {
    super::is_on(&app)
}

#[command]
#[specta::specta]
pub fn set_file_manager_menu(app: AppHandle, is_on: bool) -> Result<(), String> {
    super::set_is_on(&app, is_on)
}
