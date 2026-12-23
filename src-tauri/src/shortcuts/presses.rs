//! When each system-wide shortcut last reached Mexboard. On Wayland the
//! desktop runs the shortcut, so a press is the only sign that it works.

use serde::Serialize;
use serde_json::{Map, Value};
use tauri::{AppHandle, Emitter};
use tauri_plugin_store::StoreExt;

use super::GlobalShortcutAction;

/// The day each action's shortcut was last used, keyed by its settings field.
const STORE_KEY: &str = "globalShortcutLastUsedOn";

/// Sent to the windows on every press, so a screen waiting for one can see it.
pub const PRESSED_EVENT: &str = "global-shortcut-pressed";

#[derive(Clone, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct ShortcutPressed {
    pub action: GlobalShortcutAction,
}

pub fn record(app: &AppHandle, action: GlobalShortcutAction) {
    let _ = app.emit(PRESSED_EVENT, ShortcutPressed { action });
    let today = chrono::Local::now().date_naive().to_string();
    if last_used_on(app, action).as_deref() == Some(today.as_str()) {
        return;
    }
    if let Err(error) = save_last_used_on(app, action, today) {
        log::warn!("Failed to save when the {action:?} shortcut was used: {error}");
    }
}

/// The day, as YYYY-MM-DD, the shortcut last reached Mexboard.
pub fn last_used_on(app: &AppHandle, action: GlobalShortcutAction) -> Option<String> {
    let store = app.store(crate::settings::file_name()).ok()?;
    let days = store.get(STORE_KEY)?;
    days.get(action.settings_field())?
        .as_str()
        .map(String::from)
}

fn save_last_used_on(
    app: &AppHandle,
    action: GlobalShortcutAction,
    day: String,
) -> Result<(), String> {
    let store = app
        .store(crate::settings::file_name())
        .map_err(|error| error.to_string())?;
    let mut days = match store.get(STORE_KEY) {
        Some(Value::Object(days)) => days,
        _ => Map::new(),
    };
    days.insert(action.settings_field().to_string(), Value::String(day));
    store.set(STORE_KEY, Value::Object(days));
    store.save().map_err(|error| error.to_string())
}
