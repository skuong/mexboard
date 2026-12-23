//! Which way this Linux desktop sets up its shortcuts, and doing it that way.

use tauri::AppHandle;

use super::AddShortcutError;
use crate::shortcuts::status::desktop_command;
use crate::shortcuts::GlobalShortcutAction;

use super::{cosmic, gnome, portal, DesktopShortcutSetup};

/// Connects to the shortcuts portal where the desktop may have one.
pub fn start(app: &AppHandle) {
    if crate::commands::is_wayland_session() && !cosmic::is_cosmic_session() {
        tauri::async_runtime::spawn(portal::connect(app.clone()));
    }
}

pub fn setup() -> DesktopShortcutSetup {
    if cosmic::is_cosmic_session() {
        DesktopShortcutSetup::Cosmic
    } else if portal::is_connected() {
        DesktopShortcutSetup::Portal
    } else if gnome::is_gnome_session() && gnome::custom_shortcuts_are_available() {
        DesktopShortcutSetup::GnomeSettings
    } else {
        DesktopShortcutSetup::ByHand
    }
}

/// The keys of the desktop's shortcut, when Mexboard can read them.
pub fn keys(action: GlobalShortcutAction) -> Option<String> {
    match setup() {
        DesktopShortcutSetup::Cosmic => cosmic::keys_for(action.subcommand()),
        DesktopShortcutSetup::GnomeSettings => gnome::keys_for(action.subcommand()),
        _ => None,
    }
}

/// How the portal's desktop describes the keys it gave the shortcut.
pub fn keys_description(action: GlobalShortcutAction) -> Option<String> {
    portal::keys_description(action)
}

/// With `take_keys`, a desktop shortcut that also uses the keys gives them
/// up, where the desktop allows it.
pub fn add(
    app: &AppHandle,
    action: GlobalShortcutAction,
    accelerator: &str,
    take_keys: bool,
) -> Result<(), AddShortcutError> {
    let name = shortcut_name(action);
    let command = desktop_command(app, action);
    let subcommand = action.subcommand();
    match setup() {
        DesktopShortcutSetup::Cosmic => {
            Ok(cosmic::add(app, accelerator, name, &command, subcommand)?)
        }
        DesktopShortcutSetup::GnomeSettings => {
            gnome::add(accelerator, name, &command, subcommand, take_keys)
        }
        _ => Err(CANT_ADD.to_string().into()),
    }
}

pub fn remove(app: &AppHandle, action: GlobalShortcutAction) -> Result<(), String> {
    match setup() {
        DesktopShortcutSetup::Cosmic => cosmic::remove(app, action.subcommand()),
        DesktopShortcutSetup::GnomeSettings => gnome::remove(action.subcommand()),
        _ => Err(CANT_ADD.to_string()),
    }
}

/// For desktops where the user adds the shortcut by hand.
const CANT_ADD: &str = "Mexboard can't change this desktop's shortcuts";

/// The name the desktop's settings show for the shortcut.
fn shortcut_name(action: GlobalShortcutAction) -> &'static str {
    match action {
        GlobalShortcutAction::ToggleWindowVisibility => "Mexboard",
        GlobalShortcutAction::PasteHistoryInOrder => "Mexboard: Paste in order",
    }
}
