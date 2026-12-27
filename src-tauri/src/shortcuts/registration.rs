use std::collections::HashMap;
use std::sync::{Mutex, PoisonError};
use tauri::{AppHandle, Manager};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, Shortcut, ShortcutEvent, ShortcutState};
use tauri_plugin_store::StoreExt;

use super::{hints::CONFLICT_HINT, press_check, presses, GlobalShortcutAction, WAYLAND_HINT};
use crate::commands::is_wayland_session;

#[derive(Default)]
pub struct RegisteredShortcuts(Mutex<HashMap<GlobalShortcutAction, Shortcut>>);

pub fn register(app: &AppHandle) {
    if is_wayland_session() {
        // The grab would go to XWayland, which says yes but only passes the
        // keys on while an X11 window has focus.
        log::info!("Not registering shortcuts on Wayland. {WAYLAND_HINT}");
        return;
    }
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
    if is_wayland_session() {
        return Err("Wayland doesn't let apps register shortcuts".to_string());
    }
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

pub fn is_registered(app: &AppHandle, action: GlobalShortcutAction) -> bool {
    let state = app.state::<RegisteredShortcuts>();
    let registered = state.0.lock().unwrap_or_else(PoisonError::into_inner);
    registered.contains_key(&action)
}

pub fn handle(app: &AppHandle, shortcut: &Shortcut, event: ShortcutEvent) {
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

    let Some(action) = action else {
        log::debug!("Received an unknown shortcut: {shortcut:?}");
        return;
    };
    presses::record(app, action);
    match action {
        GlobalShortcutAction::ToggleWindowVisibility if press_check::is_checking() => {
            crate::window::show_main(app, None)
        }
        GlobalShortcutAction::ToggleWindowVisibility => crate::window::toggle_main(app, None),
        GlobalShortcutAction::PasteHistoryInOrder => crate::paste_sequence::press(app),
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

#[cfg(test)]
mod tests {
    use super::*;
    use tauri_plugin_global_shortcut::{Code, Modifiers};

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
    fn windows_key_with_apostrophe_parses() {
        let shortcut: Shortcut = to_tauri_accelerator("Meta+'").parse().unwrap();
        assert!(shortcut.matches(Modifiers::SUPER, Code::Quote));
    }

    #[test]
    fn maps_frontend_modifier_names() {
        assert_eq!(to_tauri_accelerator("Shift+Meta+V"), "Shift+Super+V");
        assert_eq!(to_tauri_accelerator("Mod+K"), "CmdOrCtrl+K");
        assert_eq!(to_tauri_accelerator("Control+Alt+V"), "Control+Alt+V");
    }
}
