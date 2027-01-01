use serde::{Deserialize, Serialize};

use super::saving::SavingStatus;
use super::{Empty, Method};

pub struct Hello;

impl Method for Hello {
    const NAME: &'static str = "app.hello";
    type Params = HelloParams;
    type Output = HelloOutput;
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[serde(rename_all = "camelCase")]
pub struct HelloParams {
    pub protocol_version: u32,
    pub client: String,
    #[serde(default)]
    pub client_kind: ClientKind,
}

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[serde(rename_all = "camelCase")]
pub enum ClientKind {
    #[default]
    CommandLine,
    Agent,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[serde(rename_all = "camelCase")]
pub struct HelloOutput {
    pub protocol_version: u32,
    pub app_version: String,
}

pub struct Status;

impl Method for Status {
    const NAME: &'static str = "app.status";
    type Params = Empty;
    type Output = AppStatus;
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[serde(rename_all = "camelCase")]
pub struct AppStatus {
    pub app_version: String,
    /// `stable` or `beta`.
    pub release_channel: String,
    pub os: String,
    /// `wayland` or `x11` on Linux, otherwise absent.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub display_server: Option<String>,
    pub signed_in: bool,
    pub sync_connected: bool,
    pub encryption: EncryptionSummary,
    pub clip_count: u32,
    /// Whether new copies are being saved to the history.
    pub monitoring: bool,
    /// The same with when a pause ends. Absent from older apps.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub saving: Option<SavingStatus>,
    /// Whether "Let agents use Mexboard" is on, so `mxb mcp` may be used.
    pub agents_allowed: bool,
    pub paths: AppPaths,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[serde(rename_all = "camelCase")]
pub struct EncryptionSummary {
    /// Such as `on`, `off`, `needs-approval` or `unknown`.
    pub state: String,
    /// The Encryption key's id in groups, the same on every device that has
    /// the key. Never the key itself.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub key_fingerprint: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[serde(rename_all = "camelCase")]
pub struct AppPaths {
    pub data_folder: String,
    pub log_folder: String,
    pub settings_file: String,
}

pub struct ShowWindow;

impl Method for ShowWindow {
    const NAME: &'static str = "window.show";
    type Params = Empty;
    type Output = Empty;
}

pub struct PasteNext;

impl Method for PasteNext {
    const NAME: &'static str = "paste.next";
    type Params = Empty;
    type Output = Empty;
}
