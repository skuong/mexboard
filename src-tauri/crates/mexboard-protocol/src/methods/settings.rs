//! Settings, read and changed through one registry with types and defaults.

use serde::{Deserialize, Serialize};
use serde_json::Value;

use super::{Empty, Method};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[serde(rename_all = "camelCase")]
pub enum SettingType {
    Boolean,
    /// A number from `allowedValues`.
    Number,
    /// A key combination such as `Control+Alt+V`.
    Shortcut,
    /// Tab names in the order they're shown, such as `clipboard,emoji`.
    Tabs,
    /// A word from `allowedValues`, such as `dark`.
    Choice,
    /// The absolute path of a folder.
    Folder,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[serde(rename_all = "camelCase")]
pub struct SettingInfo {
    /// Such as `clipboard.perPage`.
    pub key: String,
    pub description: String,
    pub value_type: SettingType,
    pub value: Value,
    pub default_value: Value,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub allowed_values: Option<Vec<Value>>,
    /// False for settings that go back to their default when the app restarts.
    pub kept_after_restart: bool,
    /// Whether an agent may set or reset it through `mxb mcp`.
    pub agents_may_change: bool,
}

pub struct ListSettings;

impl Method for ListSettings {
    const NAME: &'static str = "settings.list";
    type Params = Empty;
    type Output = SettingList;
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
pub struct SettingList {
    pub settings: Vec<SettingInfo>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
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

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
pub struct SetSettingParams {
    pub key: String,
    /// A JSON value of the setting's type, or text such as `true` or
    /// `clipboard,emoji` that the app reads as that type.
    pub value: Value,
}

/// Puts a setting back to its default.
pub struct ResetSetting;

impl Method for ResetSetting {
    const NAME: &'static str = "settings.reset";
    type Params = SettingKeyParams;
    type Output = SettingInfo;
}
