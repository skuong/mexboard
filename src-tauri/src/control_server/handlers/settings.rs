use mexboard_protocol::methods::settings::{
    SetSettingParams, SettingInfo, SettingKeyParams, SettingList,
};
use mexboard_protocol::ResponseError;
use tauri::AppHandle;

use crate::control_server::notify_setting_changed;
use crate::settings_registry;

pub fn list(app: &AppHandle) -> SettingList {
    SettingList {
        settings: settings_registry::list(app),
    }
}

pub fn get(app: &AppHandle, params: SettingKeyParams) -> Result<SettingInfo, ResponseError> {
    settings_registry::get(app, &params.key)
}

pub fn set(app: &AppHandle, params: SetSettingParams) -> Result<SettingInfo, ResponseError> {
    let setting = settings_registry::set(app, &params.key, &params.value)?;
    log::info!("{} was changed through the control socket", setting.key);
    notify_setting_changed(app, &setting);
    Ok(setting)
}

pub fn reset(app: &AppHandle, params: SettingKeyParams) -> Result<SettingInfo, ResponseError> {
    let setting = settings_registry::reset(app, &params.key)?;
    log::info!("{} was reset through the control socket", setting.key);
    notify_setting_changed(app, &setting);
    Ok(setting)
}
