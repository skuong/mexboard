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
