use std::num::NonZeroU32;

use schemars::JsonSchema;
use serde::Deserialize;

#[derive(Debug, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase")]
pub struct ListClipsInput {
    #[schemars(description = "How many clips to return, 1 to 100. Default 20.")]
    pub limit: Option<u8>,
    #[schemars(description = "How many of the newest clips to skip, for the next page.")]
    pub offset: Option<u32>,
    #[schemars(description = "Only clips whose text contains these words.")]
    pub search: Option<String>,
    #[schemars(description = "Only pinned clips.")]
    #[serde(default)]
    pub favorites_only: bool,
}

#[derive(Debug, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase")]
pub struct ClipInput {
    #[schemars(
        description = "A clip's id such as \"42\", or its place in the history such as \"@1\" for the newest clip."
    )]
    pub clip: String,
}

#[derive(Debug, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase")]
pub struct GetClipInput {
    #[schemars(
        description = "A clip's id such as \"42\", or its place in the history such as \"@1\"."
    )]
    pub clip: String,
    #[schemars(
        description = "Where to start reading long text, in characters. Use the nextOffset of the previous answer. Default 0."
    )]
    pub offset: Option<usize>,
}

#[derive(Debug, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase")]
pub struct AddClipInput {
    #[schemars(description = "The text to copy. It goes to the system clipboard and the history.")]
    pub text: String,
}

#[derive(Debug, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase")]
pub struct PinClipInput {
    #[schemars(
        description = "A clip's id such as \"42\", or its place in the history such as \"@1\"."
    )]
    pub clip: String,
    #[schemars(description = "True pins the clip, false unpins it.")]
    pub pinned: bool,
}

#[derive(Debug, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase")]
pub struct PauseSavingInput {
    #[schemars(
        description = "Start saving again on its own after this many minutes. Left out, saving stays paused until it's resumed."
    )]
    pub minutes: Option<NonZeroU32>,
}

#[derive(Debug, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase")]
pub struct SettingKeyInput {
    #[schemars(
        description = "The setting's name, such as \"clipboard.perPage\". list_settings names them all."
    )]
    pub key: String,
}

#[derive(Debug, Deserialize, JsonSchema)]
#[serde(rename_all = "camelCase")]
pub struct SetSettingInput {
    #[schemars(description = "The setting's name, such as \"clipboard.perPage\".")]
    pub key: String,
    #[schemars(
        description = "The new value as text, such as \"50\", \"false\", \"Control+Shift+V\" or \"clipboard,emoji,draw\" for tabs."
    )]
    pub value: String,
}
