use schemars::JsonSchema;
use serde::{Deserialize, Serialize};
use serde_json::Value;

use super::{Empty, Method};

#[derive(Debug, Clone, Copy, PartialEq, Eq, JsonSchema, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum SettingType {
    Boolean,
    #[schemars(description = "A number from `allowedValues`.")]
    Number,
    Shortcut,
    #[schemars(description = "Tab names in the order they're shown, such as `clipboard,emoji`.")]
    Tabs,
    #[schemars(description = "A word from `allowedValues`, such as `dark`.")]
    Choice,
    Folder,
    Text,
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SettingInfo {
    #[schemars(description = "Such as `clipboard.perPage`.")]
    pub key: String,
    pub description: String,
    pub value_type: SettingType,
    pub value: Value,
    pub default_value: Value,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub allowed_values: Option<Vec<Value>>,
    #[schemars(
        description = "False for settings that go back to their default when the app restarts."
    )]
    pub kept_after_restart: bool,
    #[schemars(description = "Whether an agent may set or reset it through `mxb mcp`.")]
    pub agents_may_change: bool,
}

pub struct ListSettings;

impl Method for ListSettings {
    const NAME: &'static str = "settings.list";
    type Params = Empty;
    type Output = SettingList;
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
pub struct SettingList {
    pub settings: Vec<SettingInfo>,
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
pub struct SettingKeyParams {
    pub key: String,
}

pub struct GetSetting;

impl Method for GetSetting {
    const NAME: &'static str = "settings.get";
    type Params = SettingKeyParams;
    type Output = SettingInfo;
}

pub struct SetSetting;

impl Method for SetSetting {
    const NAME: &'static str = "settings.set";
    type Params = SetSettingParams;
    type Output = SettingInfo;
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
pub struct SetSettingParams {
    pub key: String,
    pub value: Value,
}

pub struct ResetSetting;

impl Method for ResetSetting {
    const NAME: &'static str = "settings.reset";
    type Params = SettingKeyParams;
    type Output = SettingInfo;
}
