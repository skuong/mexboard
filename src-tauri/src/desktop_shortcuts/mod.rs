//! Shortcuts that the desktop runs, where Mexboard can't register its own
//! (Wayland). On COSMIC, Mexboard can add them to the desktop's keyboard
//! settings itself. Elsewhere the user adds them by hand.

pub mod commands;
#[cfg(target_os = "linux")]
mod cosmic;

use serde::Serialize;
use tauri::AppHandle;

use crate::shortcuts::status::desktop_command;
use crate::shortcuts::GlobalShortcutAction;

/// How a desktop shortcut gets set up on this desktop.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub enum DesktopShortcutSetup {
    /// Mexboard adds it to COSMIC's keyboard settings, after the user asks.
    Cosmic,
    /// The user adds it in the desktop's settings, with the command Mexboard shows.
    ByHand,
}

pub fn setup() -> DesktopShortcutSetup {
    #[cfg(target_os = "linux")]
    if cosmic::is_cosmic_session() {
        return DesktopShortcutSetup::Cosmic;
    }
    DesktopShortcutSetup::ByHand
}

/// The keys of the desktop's shortcut for `action`, when Mexboard can read them.
pub fn keys(action: GlobalShortcutAction) -> Option<String> {
    match setup() {
        #[cfg(target_os = "linux")]
        DesktopShortcutSetup::Cosmic => cosmic::keys_for(action.subcommand()),
        _ => None,
    }
}

pub fn add(app: &AppHandle, action: GlobalShortcutAction, accelerator: &str) -> Result<(), String> {
    match setup() {
        #[cfg(target_os = "linux")]
        DesktopShortcutSetup::Cosmic => cosmic::add(
            app,
            accelerator,
            shortcut_name(action),
            &desktop_command(app, action),
            action.subcommand(),
        ),
        _ => Err("Mexboard can't add shortcuts to this desktop's settings".into()),
    }
}

pub fn remove(app: &AppHandle, action: GlobalShortcutAction) -> Result<(), String> {
    match setup() {
        #[cfg(target_os = "linux")]
        DesktopShortcutSetup::Cosmic => cosmic::remove(app, action.subcommand()),
        _ => Err("Mexboard can't change this desktop's shortcuts".into()),
    }
}

/// The name the desktop's settings show for the shortcut.
fn shortcut_name(action: GlobalShortcutAction) -> &'static str {
    match action {
        GlobalShortcutAction::ToggleWindowVisibility => "Mexboard",
        GlobalShortcutAction::PasteHistoryInOrder => "Mexboard: Paste in order",
    }
}
