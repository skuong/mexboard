//! Where each setting lives: the settings file the window also reads, or,
//! for pausing the history, only in memory.

use mexboard_protocol::{ErrorCode, ResponseError};
use serde_json::Value;
use tauri::{AppHandle, Manager};
use tauri_plugin_store::StoreExt;

use super::definitions::SettingKey;
use super::tabs;
use crate::clipboard::monitoring::{change_saving, MonitorState, SavingChange};
use crate::commands::is_wayland_session;
use crate::shortcuts::{self, CONFLICT_HINT, WAYLAND_HINT};

/// The field in the settings file, shared with the frontend's stores.
fn file_field(key: SettingKey) -> Option<&'static str> {
    match key {
        SettingKey::ClipsPerPage => Some("clipboardPerPageLimit"),
        SettingKey::ShownTabs => Some("tabs"),
        SettingKey::ConnectSyncAutomatically => Some("syncConnectAutomatically"),
        SettingKey::AutoDownloadSmallFiles => Some("fileTransfersAutoDownloadSmall"),
        SettingKey::ReceiveFilesDirectly => Some("receiveFilesDirectly"),
        SettingKey::Theme => Some("theme"),
        SettingKey::SkipMarkedPasswords => Some("skipMarkedPasswords"),
        SettingKey::SaveDrawingsAutomatically => Some("saveDrawingsAutomatically"),
        SettingKey::ToggleWindowShortcut | SettingKey::PasteInOrderShortcut => {
            key.shortcut_action().map(|action| action.settings_field())
        }
        SettingKey::SavingNewCopies => None,
    }
}

pub fn read(app: &AppHandle, key: SettingKey) -> Value {
    if key == SettingKey::SavingNewCopies {
        return Value::Bool(app.state::<MonitorState>().is_saving());
    }
    let saved =
        file_field(key).and_then(|field| app.store(crate::settings::file_name()).ok()?.get(field));
    let value = match (key, saved) {
        (SettingKey::ShownTabs, Some(saved)) => tabs::from_saved(&saved).map(Value::from),
        (_, saved) => saved.filter(|value| !value.is_null()),
    };
    value.unwrap_or_else(|| key.default_value())
}

/// Saves a value already checked by `parse_value`. A shortcut is registered
/// first, and isn't saved if the system refuses it.
pub fn write(app: &AppHandle, key: SettingKey, value: Value) -> Result<(), ResponseError> {
    if key == SettingKey::SavingNewCopies {
        let change = if value.as_bool().unwrap_or(true) {
            SavingChange::Resume
        } else {
            SavingChange::PauseUntilResumed
        };
        change_saving(app, change);
        return Ok(());
    }
    if let (Some(action), Some(accelerator)) = (key.shortcut_action(), value.as_str()) {
        shortcuts::apply(app, action, accelerator).map_err(|error| {
            let hint = if is_wayland_session() {
                WAYLAND_HINT
            } else {
                CONFLICT_HINT
            };
            ResponseError::new(
                ErrorCode::ShortcutUnavailable,
                format!("{accelerator} can't be used: {error}."),
            )
            .with_hint(hint)
        })?;
    }
    let saved = match key {
        SettingKey::ShownTabs => {
            tabs::to_saved(&serde_json::from_value::<Vec<String>>(value).unwrap_or_default())
        }
        _ => value,
    };
    let field = file_field(key)
        .ok_or_else(|| ResponseError::new(ErrorCode::Internal, "This setting isn't saved."))?;
    let store = app.store(crate::settings::file_name()).map_err(|error| {
        ResponseError::new(
            ErrorCode::Internal,
            format!("Couldn't open the settings file: {error}"),
        )
    })?;
    store.set(field, saved);
    store.save().map_err(|error| {
        ResponseError::new(
            ErrorCode::Internal,
            format!("Couldn't save the settings file: {error}"),
        )
    })
}
