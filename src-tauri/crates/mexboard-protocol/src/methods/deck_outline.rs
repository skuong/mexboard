//! The deck outline: the part an agent writes. Mexboard lays each slide out
//! as a frame, so the agent never writes raw Excalidraw elements.

use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
pub struct DeckOutline {
    /// New slides go at the end of the deck, in this order. Slides already in
    /// the drawing keep their place; move one with update_slide.
    pub slides: Vec<OutlineSlide>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct OutlineSlide {
    /// Your own short name for the slide, such as "goals". Applying an outline
    /// again updates the slide with the same key instead of adding a copy.
    pub key: String,
    /// How the slide is laid out. Left out, it follows the content: a diagram,
    /// bullets, or a title slide.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub layout: Option<SlideLayout>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub title: Option<String>,
    /// A line under the title, on title and section slides.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub subtitle: Option<String>,
    /// One line each, shown under the title. Keep each under about 12 words.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub bullets: Vec<String>,
    /// A Mermaid diagram, such as "flowchart LR\n  A[Phone] --> B[Desktop]".
    /// Flowcharts, sequence and class diagrams become shapes you can edit.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub diagram: Option<String>,
    /// Speaker notes, shown to the presenter and on the phone remote.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub notes: Option<String>,
    /// How the slide comes in from the one before it. Default fade.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub transition: Option<SlideTransition>,
    /// Hidden slides stay in the drawing but are skipped when presenting.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub hidden: Option<bool>,
    /// Whether the bullets appear one click at a time. Default all at once.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub build: Option<BulletBuild>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub enum SlideLayout {
    /// A large title in the middle, with an optional subtitle.
    Title,
    /// A title that starts a part of the talk, with an optional subtitle.
    Section,
    /// A title at the top and bullets under it.
    Bullets,
    /// A title at the top and the diagram filling the rest.
    Diagram,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub enum SlideTransition {
    Cut,
    Fade,
    Fly,
    Zoom,
    /// Moves shapes that appear on both slides to their new place.
    Morph,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub enum BulletBuild {
    /// Every bullet shows when the slide does.
    AllAtOnce,
    /// Each bullet appears on its own click.
    EachBullet,
}
