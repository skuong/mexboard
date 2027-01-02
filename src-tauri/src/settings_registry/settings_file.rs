use mexboard_protocol::methods::paste_clips::ClipSeparator;
use mexboard_protocol::{ErrorCode, ResponseError};
use serde_json::{json, Value};
use tauri::AppHandle;
use tauri_plugin_store::StoreExt;

use super::definitions::SettingKey;
use super::tabs;

fn file_field(key: SettingKey) -> Option<&'static str> {
    match key {
        SettingKey::ClipsPerPage => Some("clipboardPerPageLimit"),
        SettingKey::ShownTabs => Some("tabs"),
        SettingKey::ConnectSyncAutomatically => Some("syncConnectAutomatically"),
        SettingKey::CopyReceivedClips => Some("copyReceivedClips"),
        SettingKey::AutoDownloadSmallFiles => Some("fileTransfersAutoDownloadSmall"),
        SettingKey::ShareFilesDirectly => Some("receiveFilesDirectly"),
        SettingKey::Theme => Some("theme"),
        SettingKey::SkipMarkedPasswords => Some("skipMarkedPasswords"),
        SettingKey::SaveDrawingsAutomatically => Some("saveDrawingsAutomatically"),
        SettingKey::PastedClipsSeparator => Some("clipSeparator"),
        SettingKey::SlideRules => Some("slideRules"),
        SettingKey::ToggleWindowShortcut | SettingKey::PasteInOrderShortcut => {
            key.shortcut_action().map(|action| action.settings_field())
        }
        SettingKey::SavingNewCopies | SettingKey::DownloadFolder | SettingKey::FileManagerMenu => {
            None
        }
    }
}

pub fn read_from_file(app: &AppHandle, key: SettingKey) -> Option<Value> {
    let saved = app
        .store(crate::settings::file_name())
        .ok()?
        .get(file_field(key)?)?;
    match key {
        SettingKey::ShownTabs => tabs::from_saved(&saved).map(Value::from),
        _ => (!saved.is_null()).then_some(saved),
    }
}

pub fn write_to_file(app: &AppHandle, key: SettingKey, value: Value) -> Result<(), ResponseError> {
    let saved = match key {
        SettingKey::ShownTabs => {
            tabs::to_saved(&serde_json::from_value::<Vec<String>>(value).unwrap_or_default())
        }
        SettingKey::PastedClipsSeparator => {
            json!(value.as_str().and_then(ClipSeparator::from_name))
        }
        _ => value,
    };
    let field = file_field(key)
        .ok_or_else(|| ResponseError::new(ErrorCode::Internal, "This setting isn't saved."))?;
    let settings_file = app
        .store(crate::settings::file_name())
        .map_err(|error| not_saved(error.to_string()))?;
    settings_file.set(field, saved);
    settings_file
        .save()
        .map_err(|error| not_saved(error.to_string()))
}

pub fn not_saved(problem: String) -> ResponseError {
    ResponseError::new(
        ErrorCode::Internal,
        format!("The setting couldn't be saved: {problem}"),
    )
}

#[cfg(test)]
mod tests {
    use super::*;
    use mexboard_protocol::MXB_ALLOWED_FIELD;

    #[test]
    fn mxb_cannot_read_or_change_whether_it_is_allowed() {
        assert!(SettingKey::from_name(MXB_ALLOWED_FIELD).is_none());
        for key in SettingKey::available() {
            assert_ne!(file_field(key), Some(MXB_ALLOWED_FIELD), "{}", key.name());
        }
    }
}
