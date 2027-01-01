use tauri::AppHandle;

use super::AddShortcutError;
use crate::shortcuts::GlobalShortcutAction;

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

#[tauri::command]
#[specta::specta]
pub fn remove_desktop_shortcut(app: AppHandle, action: GlobalShortcutAction) -> Result<(), String> {
    super::remove(&app, action)
}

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

#[tauri::command]
#[specta::specta]
pub async fn configure_portal_shortcuts() -> Result<(), String> {
    #[cfg(target_os = "linux")]
    return super::configure_through_portal().await;
    #[cfg(not(target_os = "linux"))]
    Err("This system has no shortcuts portal".into())
}
