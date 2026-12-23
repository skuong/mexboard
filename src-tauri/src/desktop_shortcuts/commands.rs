use tauri::AppHandle;

use crate::shortcuts::GlobalShortcutAction;

/// Adds a shortcut for `action` to the desktop's own keyboard settings, with
/// these keys, such as `Meta+V`.
#[tauri::command]
#[specta::specta]
pub fn add_desktop_shortcut(
    app: AppHandle,
    action: GlobalShortcutAction,
    accelerator: String,
) -> Result<(), String> {
    super::add(&app, action, &accelerator)
}

/// Takes the shortcut for `action` out of the desktop's keyboard settings.
#[tauri::command]
#[specta::specta]
pub fn remove_desktop_shortcut(app: AppHandle, action: GlobalShortcutAction) -> Result<(), String> {
    super::remove(&app, action)
}
