use crate::shortcuts::status::GlobalShortcutStatus;
use crate::shortcuts::GlobalShortcutAction;
use tauri::AppHandle;

/// Registers `accelerator` as the system-wide shortcut for `action`.
#[tauri::command]
#[specta::specta]
pub fn set_global_shortcut(
    app: AppHandle,
    action: GlobalShortcutAction,
    accelerator: String,
) -> Result<(), String> {
    crate::shortcuts::apply(&app, action, &accelerator)
}

/// Whether the system-wide shortcut for `action` works, and who owns it.
#[tauri::command]
#[specta::specta]
pub fn get_global_shortcut_status(
    app: AppHandle,
    action: GlobalShortcutAction,
) -> GlobalShortcutStatus {
    crate::shortcuts::status::status(&app, action)
}
