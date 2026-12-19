//! Clips as clients see them, and the methods that read them.

use serde::{Deserialize, Serialize};

use super::Method;

/// Names a clip: by its id, or by its place in the history (1 is the newest).
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[serde(rename_all = "camelCase")]
pub enum ClipRef {
    Id(u32),
    Position(u32),
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[serde(rename_all = "camelCase")]
pub enum ClipKind {
    Text,
    Image,
    /// Files copied in a file manager. Only their paths are kept.
    Files,
    /// Text that is a color, such as `#ff8800`.
    Color,
}

/// A clip without its full content.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[serde(rename_all = "camelCase")]
pub struct ClipSummary {
    pub id: u32,
    pub kind: ClipKind,
    /// The start of the text, on one line. Absent for images and secrets.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub preview: Option<String>,
    pub is_favorite: bool,
    pub is_secret: bool,
    /// When it was first copied, in milliseconds since 1970.
    pub created_at: i64,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub width: Option<u32>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub height: Option<u32>,
}

/// One page of the history, newest first.
pub struct ListClips;

impl Method for ListClips {
    const NAME: &'static str = "clip.list";
    type Params = ListClipsParams;
    type Output = ClipPage;
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[serde(rename_all = "camelCase", default)]
pub struct ListClipsParams {
    /// 1 to 100. The app uses 20 when it's missing.
    pub limit: Option<u8>,
    pub offset: u32,
    /// Keeps the clips whose text contains every word.
    pub search: Option<String>,
    pub favorites_only: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[serde(rename_all = "camelCase")]
pub struct ClipPage {
    pub items: Vec<ClipSummary>,
    /// How many clips match, on every page together.
    pub total: u32,
    /// Pass as `offset` for the next page. Absent on the last page.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub next_offset: Option<u32>,
}

/// One clip with its full content.
pub struct GetClip;

impl Method for GetClip {
    const NAME: &'static str = "clip.get";
    type Params = GetClipParams;
    type Output = ClipWithContent;
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[serde(rename_all = "camelCase")]
pub struct GetClipParams {
    pub clip: ClipRef,
    /// Needed to read a secret clip.
    #[serde(default)]
    pub reveal: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[serde(rename_all = "camelCase")]
pub struct ClipWithContent {
    pub clip: ClipSummary,
    pub content: ClipContent,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[serde(tag = "type", rename_all = "camelCase")]
pub enum ClipContent {
    Text { text: String },
    Image { png_base64: String },
    Files { paths: Vec<String> },
}
