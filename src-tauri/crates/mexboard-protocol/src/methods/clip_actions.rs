use serde::{Deserialize, Serialize};

use super::clip::{ClipRef, ClipSummary};
use super::{Empty, Method};

pub struct AddClip;

impl Method for AddClip {
    const NAME: &'static str = "clip.add";
    type Params = AddClipParams;
    type Output = ClipSummary;
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
pub struct AddClipParams {
    pub text: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
pub struct ClipParams {
    pub clip: ClipRef,
}

pub struct CopyClip;

impl Method for CopyClip {
    const NAME: &'static str = "clip.copy";
    type Params = ClipParams;
    type Output = ClipSummary;
}

pub struct PasteClip;

impl Method for PasteClip {
    const NAME: &'static str = "clip.paste";
    type Params = ClipParams;
    type Output = Empty;
}

pub struct SetFavorite;

impl Method for SetFavorite {
    const NAME: &'static str = "clip.setFavorite";
    type Params = SetFavoriteParams;
    type Output = ClipSummary;
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[serde(rename_all = "camelCase")]
pub struct SetFavoriteParams {
    pub clip: ClipRef,
    pub is_favorite: bool,
}

pub struct DeleteClip;

impl Method for DeleteClip {
    const NAME: &'static str = "clip.delete";
    type Params = ClipParams;
    type Output = ClipSummary;
}

pub struct ClearClips;

impl Method for ClearClips {
    const NAME: &'static str = "clip.clear";
    type Params = ClearClipsParams;
    type Output = ClearClipsOutput;
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[serde(rename_all = "camelCase", default)]
pub struct ClearClipsParams {
    pub include_favorites: bool,
    pub dry_run: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[serde(rename_all = "camelCase")]
pub struct ClearClipsOutput {
    pub deleted: u32,
    pub kept: u32,
    pub dry_run: bool,
}
