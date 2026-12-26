//! Reads and changes each setting where it lives: mostly the settings file,
//! and for some settings the feature they belong to.

use std::path::Path;

use mexboard_protocol::{ErrorCode, ResponseError};
use serde_json::{json, Value};
use tauri::{AppHandle, Manager};

use super::definitions::SettingKey;
use super::settings_file::{not_saved, read_from_file, write_to_file};
use crate::clipboard::last_chosen_separator::last_chosen_separator;
use crate::clipboard::monitoring::{change_saving, MonitorState, SavingChange};
use crate::commands::is_wayland_session;
use crate::shortcuts::{self, CONFLICT_HINT, WAYLAND_HINT};
use crate::{downloads, file_manager_menus};

pub fn read(app: &AppHandle, key: SettingKey) -> Value {
    match key {
        SettingKey::SavingNewCopies => json!(app.state::<MonitorState>().is_saving()),
        SettingKey::PastedClipsSeparator => json!(last_chosen_separator(app).name()),
        SettingKey::FileManagerMenu => json!(file_manager_menus::is_on(app)),
        SettingKey::DownloadFolder => downloads::chosen_folder(app)
            .map_or_else(|| default_value(app, key), |folder| path_value(&folder)),
        _ => read_from_file(app, key).unwrap_or_else(|| key.default_value()),
    }
}

pub fn default_value(app: &AppHandle, key: SettingKey) -> Value {
    match key {
        SettingKey::DownloadFolder => {
            downloads::downloads_folder(app).map_or(Value::Null, |folder| path_value(&folder))
        }
        _ => key.default_value(),
    }
}

/// The value must already be checked by `parse_value`.
pub fn write(app: &AppHandle, key: SettingKey, value: Value) -> Result<(), ResponseError> {
    match key {
        SettingKey::SavingNewCopies => {
            pause_or_resume(app, &value);
            Ok(())
        }
        SettingKey::FileManagerMenu => {
            file_manager_menus::set_is_on(app, value.as_bool().unwrap_or(true)).map_err(not_saved)
        }
        SettingKey::DownloadFolder => {
            let folder = Path::new(value.as_str().unwrap_or_default());
            downloads::choose_folder(app, folder)
                .map_err(|problem| ResponseError::new(ErrorCode::InvalidSettingValue, problem))
        }
        SettingKey::ToggleWindowShortcut | SettingKey::PasteInOrderShortcut => {
            register_shortcut(app, key, &value)?;
            write_to_file(app, key, value)
        }
        _ => write_to_file(app, key, value),
    }
}

pub fn reset(app: &AppHandle, key: SettingKey) -> Result<(), ResponseError> {
    match key {
        SettingKey::DownloadFolder => downloads::forget_chosen_folder(app).map_err(not_saved),
        _ => write(app, key, key.default_value()),
    }
}

fn path_value(path: &Path) -> Value {
    json!(path.to_string_lossy())
}

fn pause_or_resume(app: &AppHandle, value: &Value) {
    let change = if value.as_bool().unwrap_or(true) {
        SavingChange::Resume
    } else {
        SavingChange::PauseUntilResumed
    };
    change_saving(app, change);
}

/// Comes before saving, so a shortcut the system refuses isn't saved.
fn register_shortcut(app: &AppHandle, key: SettingKey, value: &Value) -> Result<(), ResponseError> {
    let (Some(action), Some(accelerator)) = (key.shortcut_action(), value.as_str()) else {
        return Ok(());
    };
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
    })
}
