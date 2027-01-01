use crate::shortcuts::status::GlobalShortcutStatus;
use crate::shortcuts::GlobalShortcutAction;
use tauri::AppHandle;

#[tauri::command]
#[specta::specta]
pub fn set_global_shortcut(
    app: AppHandle,
    action: GlobalShortcutAction,
    accelerator: String,
) -> Result<(), String> {
    crate::shortcuts::apply(&app, action, &accelerator)
}

#[tauri::command]
#[specta::specta]
pub fn get_global_shortcut_status(
    app: AppHandle,
    action: GlobalShortcutAction,
) -> GlobalShortcutStatus {
    crate::shortcuts::status::status(&app, action)
}
