use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

use super::deck_outline::OutlineSlide;
use super::outline_icons::OutlineCard;
use super::slide_layout::SlideLayout;
use super::slide_theme::SlideTheme;
use super::slide_transition::{SlideTransition, TransitionEasing};

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct DrawingView {
    pub drawing: String,
    #[schemars(
        description = "Changes whenever the drawing does. Pass it as ifRevision to a change."
    )]
    pub revision: String,
    #[schemars(description = "Whether it's open in the Draw window, where changes show at once.")]
    pub open_in_window: bool,
    pub slides: Vec<SlideView>,
    #[schemars(description = "Elements outside every frame, which no slide shows.")]
    pub elements_outside_slides: u32,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub elements: Option<Vec<ElementView>>,
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct SlideView {
    #[schemars(description = "Its place in the deck, from 1.")]
    pub number: u32,
    pub name: String,
    #[schemars(description = "The outline key, for slides an outline made.")]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub key: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub layout: Option<SlideLayout>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub theme: Option<SlideTheme>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub title: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub subtitle: Option<String>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub bullets: Vec<String>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub cards: Vec<OutlineCard>,
    #[schemars(description = "Every icon an outline put on the slide, such as `lucide:rocket`.")]
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub icons: Vec<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub diagram: Option<String>,
    #[schemars(
        description = "The words of the slide's chart, number, comparison, steps, picture or own shapes."
    )]
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub content_text: Vec<String>,
    #[schemars(
        description = "Text on the slide that an outline didn't make, such as a label a person drew."
    )]
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub other_text: Vec<String>,
    pub notes: String,
    pub transition: SlideTransition,
    pub transition_ms: u32,
    #[serde(default)]
    pub transition_easing: TransitionEasing,
    pub hidden: bool,
    #[schemars(description = "Clicks it takes to show everything that animates in.")]
    pub clicks: u32,
    pub element_count: u32,
    #[schemars(
        description = "The outline entry the slide was made from, when asked for with includeElements. Change it and apply it again to change the slide."
    )]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub outline: Option<OutlineSlide>,
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct ElementView {
    pub id: String,
    #[schemars(description = "The Excalidraw type, such as `rectangle`, `arrow` or `text`.")]
    pub kind: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub text: Option<String>,
    #[schemars(description = "The slide it's on, by number.")]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub slide: Option<u32>,
    pub x: i32,
    pub y: i32,
    pub width: i32,
    pub height: i32,
}
