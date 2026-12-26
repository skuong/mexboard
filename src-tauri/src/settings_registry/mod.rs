//! Every setting that `mxb` and agents can read and change, each with its
//! type and default, so a client never needs to know how the app stores it.

pub(crate) mod definitions;
mod parse_value;
mod settings_file;
mod stored_value;
mod tabs;

use mexboard_protocol::methods::settings::SettingInfo;
use mexboard_protocol::{ErrorCode, ResponseError};
use serde_json::Value;
use tauri::AppHandle;

pub use definitions::SettingKey;

pub fn list(app: &AppHandle) -> Vec<SettingInfo> {
    SettingKey::available().map(|key| info(app, key)).collect()
}

pub fn get(app: &AppHandle, name: &str) -> Result<SettingInfo, ResponseError> {
    Ok(info(app, find(name)?))
}

/// Changes a setting. `raw` is a JSON value of the setting's type, or text
/// such as `true` that's read as that type.
pub fn set(app: &AppHandle, name: &str, raw: &Value) -> Result<SettingInfo, ResponseError> {
    let key = find(name)?;
    let value = parse_value::parse(key, raw)?;
    stored_value::write(app, key, value)?;
    Ok(info(app, key))
}

pub fn reset(app: &AppHandle, name: &str) -> Result<SettingInfo, ResponseError> {
    let key = find(name)?;
    stored_value::reset(app, key)?;
    Ok(info(app, key))
}

/// The value of a true-or-false setting, or its default when the file holds something else.
pub fn is_on(app: &AppHandle, key: SettingKey) -> bool {
    stored_value::read(app, key)
        .as_bool()
        .or_else(|| key.default_value().as_bool())
        .unwrap_or(false)
}

fn info(app: &AppHandle, key: SettingKey) -> SettingInfo {
    SettingInfo {
        key: key.name().to_string(),
        description: key.description().to_string(),
        value_type: key.value_type(),
        value: stored_value::read(app, key),
        default_value: stored_value::default_value(app, key),
        allowed_values: key.allowed_values(),
        kept_after_restart: key.kept_after_restart(),
        agents_may_change: key.agents_may_change(),
    }
}

fn find(name: &str) -> Result<SettingKey, ResponseError> {
    SettingKey::from_name(name).ok_or_else(|| {
        ResponseError::new(
            ErrorCode::UnknownSetting,
            format!("There's no setting named {name}."),
        )
        .with_hint("Run `mxb settings list` to see every setting.")
    })
}
