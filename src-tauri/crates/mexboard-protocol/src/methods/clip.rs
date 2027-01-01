use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

use super::Method;

#[derive(Debug, Clone, Copy, PartialEq, Eq, JsonSchema, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum ClipRef {
    Id(u32),
    Position(u32),
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, JsonSchema, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum ClipKind {
    Text,
    Image,
    #[schemars(description = "Files copied in a file manager. Only their paths are kept.")]
    Files,
    #[schemars(description = "Text that is a color, such as `#ff8800`.")]
    Color,
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ClipSummary {
    pub id: u32,
    pub kind: ClipKind,
    #[schemars(description = "The start of the text, on one line. Absent for images and secrets.")]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub preview: Option<String>,
    pub is_favorite: bool,
    pub is_secret: bool,
    #[schemars(description = "When it was first copied, in milliseconds since 1970.")]
    pub created_at: i64,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub width: Option<u32>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub height: Option<u32>,
}

pub struct ListClips;

impl Method for ListClips {
    const NAME: &'static str = "clip.list";
    type Params = ListClipsParams;
    type Output = ClipPage;
}

#[derive(Debug, Clone, Default, JsonSchema, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct ListClipsParams {
    pub limit: Option<u8>,
    pub offset: u32,
    pub search: Option<String>,
    pub favorites_only: bool,
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ClipPage {
    pub items: Vec<ClipSummary>,
    #[schemars(description = "How many clips match, on every page together.")]
    pub total: u32,
    #[schemars(description = "Pass as `offset` for the next page. Absent on the last page.")]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub next_offset: Option<u32>,
}

pub struct GetClip;

impl Method for GetClip {
    const NAME: &'static str = "clip.get";
    type Params = GetClipParams;
    type Output = ClipWithContent;
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GetClipParams {
    pub clip: ClipRef,
    #[serde(default)]
    pub reveal: bool,
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ClipWithContent {
    pub clip: ClipSummary,
    pub content: ClipContent,
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[serde(tag = "type", rename_all = "camelCase")]
pub enum ClipContent {
    Text { text: String },
    Image { png_base64: String },
    Files { paths: Vec<String> },
}
