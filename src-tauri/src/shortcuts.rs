use std::sync::{Mutex, PoisonError};
use tauri::{AppHandle, Manager};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, Shortcut};
use tauri_plugin_store::StoreExt;

#[cfg(target_os = "macos")]
pub const DEFAULT_TOGGLE_ACCELERATOR: &str = "Shift+Meta+V";

#[cfg(target_os = "windows")]
pub const DEFAULT_TOGGLE_ACCELERATOR: &str = "Alt+Meta+V";

#[cfg(target_os = "linux")]
pub const DEFAULT_TOGGLE_ACCELERATOR: &str = "Meta+V";

const TOGGLE_FIELD: &str = "toggleWindowVisibility";

#[derive(Default)]
pub struct ToggleShortcut(Mutex<Option<Shortcut>>);

pub fn register(app: &AppHandle) {
    let accelerator = load_accelerator(app);
    match apply(app, &accelerator) {
        Ok(()) => log::info!("Registered toggle shortcut {accelerator}"),
        Err(error) => {
            log::warn!("Failed to register toggle shortcut {accelerator}: {error}. {CONFLICT_HINT}")
        }
    }
}

pub fn apply(app: &AppHandle, accelerator: &str) -> Result<(), String> {
    let shortcut: Shortcut = to_tauri_accelerator(accelerator)
        .parse()
        .map_err(|e| format!("invalid accelerator: {e}"))?;

    let global_shortcut = app.global_shortcut();
    let state = app.state::<ToggleShortcut>();

    // Holding the lock throughout keeps two concurrent calls from both
    // registering. Poisoning can't leave an `Option<Shortcut>` invalid.
    let mut registered_shortcut = state.0.lock().unwrap_or_else(PoisonError::into_inner);
    if *registered_shortcut == Some(shortcut) {
        return Ok(());
    }

    global_shortcut
        .register(shortcut)
        .map_err(|error| error.to_string())?;
    if let Some(previous) = registered_shortcut.replace(shortcut) {
        if let Err(error) = global_shortcut.unregister(previous) {
            log::warn!("Failed to unregister the previous toggle shortcut: {error}");
        }
    }
    Ok(())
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

fn load_accelerator(app: &AppHandle) -> String {
    app.store(crate::settings::file_name())
        .ok()
        .and_then(|store| store.get(TOGGLE_FIELD))
        .and_then(|value| value.as_str().map(String::from))
        .unwrap_or_else(|| DEFAULT_TOGGLE_ACCELERATOR.to_string())
}

/// Why registering a shortcut usually fails, and what to do about it.
#[cfg(target_os = "linux")]
const CONFLICT_HINT: &str = "Another app or your desktop environment likely owns this combo. \
    Pick a different one in Preferences or free it in system settings.";
#[cfg(target_os = "windows")]
const CONFLICT_HINT: &str = "Another app has already registered this combo. Pick a different one \
    in Preferences, or use PowerToys Keyboard Manager to remap a combo to `mexboard.exe toggle`.";
#[cfg(target_os = "macos")]
const CONFLICT_HINT: &str = "Another app may own this combo. Check System Settings > Keyboard > \
    Keyboard Shortcuts, or pick a different one in Preferences.";
#[cfg(not(any(target_os = "linux", target_os = "windows", target_os = "macos")))]
const CONFLICT_HINT: &str = "";
