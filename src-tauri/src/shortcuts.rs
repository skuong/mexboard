use serde::Deserialize;
use std::collections::HashMap;
use std::sync::{Mutex, PoisonError};
use tauri::{AppHandle, Manager, Runtime};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, Shortcut, ShortcutEvent, ShortcutState};
use tauri_plugin_store::StoreExt;

/// What a system-wide shortcut does.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Deserialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub enum GlobalShortcutAction {
    /// Shows Mexboard, or hides it when it's showing.
    ToggleWindowVisibility,
    /// Pastes the next older history item, starting from the newest.
    PasteHistoryInOrder,
}

impl GlobalShortcutAction {
    pub const ALL: [Self; 2] = [Self::ToggleWindowVisibility, Self::PasteHistoryInOrder];

    /// The settings field that holds the shortcut, shared with the frontend.
    pub fn settings_field(self) -> &'static str {
        match self {
            Self::ToggleWindowVisibility => "toggleWindowVisibility",
            Self::PasteHistoryInOrder => "pasteHistoryInOrder",
        }
    }

    pub fn default_accelerator(self) -> &'static str {
        match self {
            Self::ToggleWindowVisibility => DEFAULT_TOGGLE_ACCELERATOR,
            Self::PasteHistoryInOrder => DEFAULT_PASTE_IN_ORDER_ACCELERATOR,
        }
    }
}

#[cfg(target_os = "macos")]
pub const DEFAULT_TOGGLE_ACCELERATOR: &str = "Shift+Meta+V";

#[cfg(target_os = "windows")]
pub const DEFAULT_TOGGLE_ACCELERATOR: &str = "Alt+Meta+V";

#[cfg(not(any(target_os = "macos", target_os = "windows")))]
pub const DEFAULT_TOGGLE_ACCELERATOR: &str = "Meta+V";

/// Control+Option+V on macOS: Cmd+Option+V moves files in Finder and
/// Cmd+Shift+V is "paste without formatting" in many apps.
pub const DEFAULT_PASTE_IN_ORDER_ACCELERATOR: &str = "Control+Alt+V";

/// The shortcut registered for each action.
#[derive(Default)]
pub struct RegisteredShortcuts(Mutex<HashMap<GlobalShortcutAction, Shortcut>>);

/// Registers every action's saved shortcut, or its default.
pub fn register(app: &AppHandle) {
    for action in GlobalShortcutAction::ALL {
        let accelerator = load_accelerator(app, action);
        match apply(app, action, &accelerator) {
            Ok(()) => log::info!("Registered {action:?} shortcut {accelerator}"),
            Err(error) => log::warn!(
                "Failed to register {action:?} shortcut {accelerator}: {error}. {CONFLICT_HINT}"
            ),
        }
    }
}

/// Registers `accelerator` for `action`, replacing its previous shortcut.
pub fn apply(
    app: &AppHandle,
    action: GlobalShortcutAction,
    accelerator: &str,
) -> Result<(), String> {
    let shortcut: Shortcut = to_tauri_accelerator(accelerator)
        .parse()
        .map_err(|e| format!("invalid accelerator: {e}"))?;

    let global_shortcut = app.global_shortcut();
    let state = app.state::<RegisteredShortcuts>();

    // Holding the lock throughout keeps two concurrent calls from both
    // registering. Poisoning can't leave the map invalid.
    let mut registered = state.0.lock().unwrap_or_else(PoisonError::into_inner);
    if registered.get(&action) == Some(&shortcut) {
        return Ok(());
    }
    if let Some((other, _)) = registered
        .iter()
        .find(|(other, existing)| **other != action && **existing == shortcut)
    {
        return Err(format!("it is already the shortcut for {other:?}"));
    }

    global_shortcut
        .register(shortcut)
        .map_err(|error| error.to_string())?;
    if let Some(previous) = registered.insert(action, shortcut) {
        if let Err(error) = global_shortcut.unregister(previous) {
            log::warn!("Failed to unregister the previous {action:?} shortcut: {error}");
        }
    }
    Ok(())
}

/// Whether the system accepted the shortcut for `action`.
pub fn is_registered(app: &AppHandle, action: GlobalShortcutAction) -> bool {
    let state = app.state::<RegisteredShortcuts>();
    let registered = state.0.lock().unwrap_or_else(PoisonError::into_inner);
    registered.contains_key(&action)
}

/// Runs the action of a shortcut the user pressed.
pub fn handle<R: Runtime>(app: &AppHandle<R>, shortcut: &Shortcut, event: ShortcutEvent) {
    if event.state != ShortcutState::Pressed {
        return;
    }
    let action = app
        .state::<RegisteredShortcuts>()
        .0
        .lock()
        .unwrap_or_else(PoisonError::into_inner)
        .iter()
        .find(|(_, registered)| *registered == shortcut)
        .map(|(action, _)| *action);

    match action {
        Some(GlobalShortcutAction::ToggleWindowVisibility) => crate::window::toggle_main(app),
        Some(GlobalShortcutAction::PasteHistoryInOrder) => crate::paste_sequence::press(app),
        None => log::debug!("Received an unknown shortcut: {shortcut:?}"),
    }
}

fn to_tauri_accelerator(accelerator: &str) -> String {
    accelerator
        .split('+')
        .map(|t| match t.trim() {
            "Meta" => "Super",
            "Mod" => "CmdOrCtrl",
            other => other,
        })
        .collect::<Vec<_>>()
        .join("+")
}

pub fn load_accelerator(app: &AppHandle, action: GlobalShortcutAction) -> String {
    app.store(crate::settings::file_name())
        .ok()
        .and_then(|store| store.get(action.settings_field()))
        .and_then(|value| value.as_str().map(String::from))
        .unwrap_or_else(|| action.default_accelerator().to_string())
}

/// Why registering a shortcut usually fails, and what to do about it.
#[cfg(target_os = "linux")]
pub const CONFLICT_HINT: &str = "Another app or your desktop environment likely owns this combo. \
    Pick a different one in Preferences or free it in system settings. On Wayland, bind \
    `mexboard show` or `mexboard paste-next` in your desktop's keyboard settings instead.";
#[cfg(target_os = "windows")]
pub const CONFLICT_HINT: &str =
    "Another app has already registered this combo. Pick a different one \
    in Preferences, or use PowerToys Keyboard Manager to remap a combo to `mexboard.exe show`.";
#[cfg(target_os = "macos")]
pub const CONFLICT_HINT: &str =
    "Another app may own this combo. Check System Settings > Keyboard > \
    Keyboard Shortcuts, or pick a different one in Preferences.";
#[cfg(not(any(target_os = "linux", target_os = "windows", target_os = "macos")))]
pub const CONFLICT_HINT: &str = "";

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn defaults_parse_as_shortcuts() {
        for action in GlobalShortcutAction::ALL {
            let accelerator = to_tauri_accelerator(action.default_accelerator());
            assert!(
                accelerator.parse::<Shortcut>().is_ok(),
                "{accelerator} should parse"
            );
        }
    }

    #[test]
    fn maps_frontend_modifier_names() {
        assert_eq!(to_tauri_accelerator("Shift+Meta+V"), "Shift+Super+V");
        assert_eq!(to_tauri_accelerator("Mod+K"), "CmdOrCtrl+K");
        assert_eq!(to_tauri_accelerator("Control+Alt+V"), "Control+Alt+V");
    }
}
