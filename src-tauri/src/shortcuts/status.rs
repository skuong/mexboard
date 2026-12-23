//! Whether a system-wide shortcut works, as Settings and `mxb doctor` show it.

use serde::Serialize;
use tauri::AppHandle;

use super::{is_registered, load_accelerator, presses, GlobalShortcutAction};
use crate::commands::is_wayland_session;
use crate::desktop_shortcuts::{self, DesktopShortcutSetup};

/// Who turns the keys into a Mexboard action.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub enum ShortcutOwner {
    /// Mexboard registers the keys with the system itself.
    Mexboard,
    /// The desktop's keyboard settings run a Mexboard command (Wayland).
    Desktop,
}

#[derive(Clone, Debug, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct GlobalShortcutStatus {
    pub owner: ShortcutOwner,
    /// How the desktop's shortcut gets set up, when the desktop is the owner.
    pub desktop_setup: Option<DesktopShortcutSetup>,
    /// The keys, when Mexboard registers them or can read them from the desktop.
    pub keys: Option<String>,
    /// The keys in the desktop's own words, when the shortcuts portal gave them.
    pub keys_description: Option<String>,
    /// Whether the system took the keys. Always false when the desktop owns them.
    pub is_registered: bool,
    /// The command the desktop's shortcut should run, when it is the owner.
    pub desktop_command: Option<String>,
    /// The day, as YYYY-MM-DD, the shortcut last reached Mexboard.
    pub last_used_on: Option<String>,
}

pub fn status(app: &AppHandle, action: GlobalShortcutAction) -> GlobalShortcutStatus {
    let last_used_on = presses::last_used_on(app, action);
    if is_wayland_session() {
        return GlobalShortcutStatus {
            owner: ShortcutOwner::Desktop,
            desktop_setup: Some(desktop_shortcuts::setup()),
            keys: desktop_shortcuts::keys(action),
            keys_description: desktop_shortcuts::keys_description(action),
            is_registered: false,
            desktop_command: Some(desktop_command(app, action)),
            last_used_on,
        };
    }
    GlobalShortcutStatus {
        owner: ShortcutOwner::Mexboard,
        desktop_setup: None,
        keys: Some(load_accelerator(app, action)),
        keys_description: None,
        is_registered: is_registered(app, action),
        desktop_command: None,
        last_used_on,
    }
}

/// The command for the desktop's shortcut. `--from-shortcut` tells Mexboard
/// that a shortcut ran it, so it can count the press.
pub fn desktop_command(app: &AppHandle, action: GlobalShortcutAction) -> String {
    format!("{} {} --from-shortcut", launcher(app), action.subcommand())
}

#[cfg(target_os = "linux")]
fn launcher(app: &AppHandle) -> String {
    crate::utils::launcher_path::launcher_command(app).unwrap_or_else(|_| "mexboard".into())
}

#[cfg(not(target_os = "linux"))]
fn launcher(_app: &AppHandle) -> String {
    "mexboard".into()
}
