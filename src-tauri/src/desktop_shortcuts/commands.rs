use tauri::AppHandle;

use super::AddShortcutError;
use crate::shortcuts::GlobalShortcutAction;

/// Adds a shortcut for `action` to the desktop's own keyboard settings, with
/// these keys, such as `Meta+V`. With `take_keys`, a desktop shortcut that
/// also uses them gives them up, which the user must have agreed to.
#[tauri::command]
#[specta::specta]
pub fn add_desktop_shortcut(
    app: AppHandle,
    action: GlobalShortcutAction,
    accelerator: String,
    take_keys: bool,
) -> Result<(), AddShortcutError> {
    super::add(&app, action, &accelerator, take_keys)
}

/// Takes the shortcut for `action` out of the desktop's keyboard settings.
#[tauri::command]
#[specta::specta]
pub fn remove_desktop_shortcut(app: AppHandle, action: GlobalShortcutAction) -> Result<(), String> {
    super::remove(&app, action)
}

/// Asks for both shortcuts through the desktop's shortcuts portal, which
/// shows its own dialog.
#[tauri::command]
#[specta::specta]
pub async fn bind_portal_shortcuts(app: AppHandle) -> Result<(), String> {
    #[cfg(target_os = "linux")]
    return super::bind_through_portal(&app).await;
    #[cfg(not(target_os = "linux"))]
    {
        let _ = app;
        Err("This system has no shortcuts portal".into())
    }
}

/// Opens the desktop's own page for changing the portal's shortcuts.
#[tauri::command]
#[specta::specta]
pub async fn configure_portal_shortcuts() -> Result<(), String> {
    #[cfg(target_os = "linux")]
    return super::configure_through_portal().await;
    #[cfg(not(target_os = "linux"))]
    Err("This system has no shortcuts portal".into())
}
