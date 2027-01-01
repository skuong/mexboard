use serde::{Deserialize, Serialize};

use super::deck_outline::DeckOutline;
use super::design_check::DesignProblem;
use super::drawing_view::SlideView;
use super::slide_transition::{SlideTransition, TransitionEasing};
use super::Method;

pub struct ApplyOutline;

impl Method for ApplyOutline {
    const NAME: &'static str = "drawing.applyOutline";
    type Params = ApplyOutlineParams;
    type Output = AppliedOutline;
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct ApplyOutlineParams {
    /// The drawing's name, with or without `.excalidraw`. A new drawing is
    /// made when none has this name.
    pub drawing: String,
    pub outline: DeckOutline,
    /// The revision from your last read. The change is refused if the
    /// drawing has changed since.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub if_revision: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct AppliedOutline {
    pub drawing: String,
    pub revision: String,
    pub created_drawing: bool,
    pub slides: Vec<AppliedSlide>,
    pub saved: DrawingSave,
    /// What to fix on these slides. Fix the entries and apply the outline again.
    #[serde(default)]
    pub design_problems: Vec<DesignProblem>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct AppliedSlide {
    pub key: String,
    /// Its place in the deck, from 1.
    pub number: u32,
    pub change: SlideChange,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub enum SlideChange {
    Created,
    Updated,
    Unchanged,
}

/// Whether a change reached the file.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub enum DrawingSave {
    Saved,
    /// The drawing is open with the person's own unsaved changes, so the
    /// change is on screen and waits for them to save.
    UnsavedInOpenWindow,
}

pub struct UpdateSlide;

impl Method for UpdateSlide {
    const NAME: &'static str = "drawing.updateSlide";
    type Params = UpdateSlideParams;
    type Output = UpdatedSlide;
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct UpdateSlideParams {
    pub drawing: String,
    /// The slide's number in deck order such as "2", its key, or its name.
    pub slide: String,
    pub changes: SlideChanges,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub if_revision: Option<String>,
}

/// Only the fields given change.
#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct SlideChanges {
    /// The slide's name in the slide rail.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub name: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub notes: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub transition: Option<SlideTransition>,
    /// 0 to 5000 milliseconds.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub transition_ms: Option<u32>,
    /// How the transition's speed changes.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub transition_easing: Option<TransitionEasing>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub hidden: Option<bool>,
    /// Move the slide to this place in the deck, from 1.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub position: Option<u32>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct UpdatedSlide {
    pub drawing: String,
    pub revision: String,
    pub slide: SlideView,
    pub saved: DrawingSave,
}
