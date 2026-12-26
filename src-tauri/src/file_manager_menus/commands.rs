//! Tauri commands for the "Send to device" entries in file managers' menus.

use tauri::{command, AppHandle};

#[command]
#[specta::specta]
pub fn file_manager_menu_is_on(app: AppHandle) -> bool {
    super::is_on(&app)
}

/// Adds "Send to device" to file managers' menus, or takes it out.
#[command]
#[specta::specta]
pub fn set_file_manager_menu(app: AppHandle, is_on: bool) -> Result<(), String> {
    super::set_is_on(&app, is_on)
}
