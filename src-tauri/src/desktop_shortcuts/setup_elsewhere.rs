//! Windows and macOS let Mexboard register its own shortcuts, so no desktop
//! settings are involved there.

use tauri::AppHandle;

use super::{AddShortcutError, DesktopShortcutSetup};
use crate::shortcuts::GlobalShortcutAction;

const NOT_HERE: &str = "This system's shortcuts are Mexboard's own";

pub fn start(_app: &AppHandle) {}

pub fn setup() -> DesktopShortcutSetup {
    DesktopShortcutSetup::ByHand
}

pub fn keys(_action: GlobalShortcutAction) -> Option<String> {
    None
}

pub fn keys_description(_action: GlobalShortcutAction) -> Option<String> {
    None
}

pub fn add(
    _app: &AppHandle,
    _action: GlobalShortcutAction,
    _accelerator: &str,
    _take_keys: bool,
) -> Result<(), AddShortcutError> {
    Err(NOT_HERE.to_string().into())
}

pub fn remove(_app: &AppHandle, _action: GlobalShortcutAction) -> Result<(), String> {
    Err(NOT_HERE.to_string())
}
