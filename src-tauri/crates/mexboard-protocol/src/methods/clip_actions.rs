//! Methods that change the clipboard or the history.

use serde::{Deserialize, Serialize};

use super::clip::{ClipRef, ClipSummary};
use super::{Empty, Method};

/// Copies text to the system clipboard and saves it in the history.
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

/// Parameters for methods that act on one clip.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
pub struct ClipParams {
    pub clip: ClipRef,
}

/// Copies an older clip back to the system clipboard.
pub struct CopyClip;

impl Method for CopyClip {
    const NAME: &'static str = "clip.copy";
    type Params = ClipParams;
    type Output = ClipSummary;
}

/// Copies a clip and pastes it into the focused app.
pub struct PasteClip;

impl Method for PasteClip {
    const NAME: &'static str = "clip.paste";
    type Params = ClipParams;
    type Output = Empty;
}

/// Pins a clip as a favorite, or unpins it.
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

/// Deletes the history, keeping favorites unless asked not to.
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
    /// Counts what would be deleted without deleting it.
    pub dry_run: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[serde(rename_all = "camelCase")]
pub struct ClearClipsOutput {
    /// Deleted, or that would be deleted on a dry run.
    pub deleted: u32,
    pub kept: u32,
    pub dry_run: bool,
}
