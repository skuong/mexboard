use serde::Serialize;
use tauri::{AppHandle, Manager};

use super::{is_registered, load_accelerator, presses, GlobalShortcutAction};
use crate::commands::is_wayland_session;
use crate::desktop_shortcuts::{self, DesktopShortcutSetup};
use crate::paste_sequence::PasteSequence;

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub enum ShortcutOwner {
    Mexboard,
    Desktop,
}

#[derive(Clone, Debug, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct GlobalShortcutStatus {
    pub owner: ShortcutOwner,
    pub desktop_setup: Option<DesktopShortcutSetup>,
    pub keys: Option<String>,
    pub keys_description: Option<String>,
    pub is_registered: bool,
    pub desktop_command: Option<String>,
    pub last_used_on: Option<String>,
    pub last_press_failure: Option<String>,
}

pub fn status(app: &AppHandle, action: GlobalShortcutAction) -> GlobalShortcutStatus {
    let last_used_on = presses::last_used_on(app, action);
    let last_press_failure = last_press_failure(app, action);
    if is_wayland_session() {
        return GlobalShortcutStatus {
            owner: ShortcutOwner::Desktop,
            desktop_setup: Some(desktop_shortcuts::setup()),
            keys: desktop_shortcuts::keys(action),
            keys_description: desktop_shortcuts::keys_description(action),
            is_registered: false,
            desktop_command: Some(desktop_command(app, action)),
            last_used_on,
            last_press_failure,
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
        last_press_failure,
    }
}

fn last_press_failure(app: &AppHandle, action: GlobalShortcutAction) -> Option<String> {
    match action {
        GlobalShortcutAction::PasteHistoryInOrder => app.state::<PasteSequence>().last_failure(),
        GlobalShortcutAction::ToggleWindowVisibility => None,
    }
}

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
