use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

use super::drawn_shape::DrawnShape;
use super::outline_blocks::{OutlineComparison, OutlineNumber, OutlineStep};
use super::outline_chart::OutlineChart;
use super::outline_icons::{IconColor, OutlineBullet, OutlineCard};
use super::outline_picture::OutlinePicture;
use super::slide_layout::{BulletBuild, SlideLayout};
use super::slide_theme::SlideTheme;
use super::slide_transition::SlideTransition;

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct DeckOutline {
    #[schemars(
        description = "New slides go at the end of the deck, in this order. Slides already in the drawing keep their place; move one with update_slide."
    )]
    pub slides: Vec<OutlineSlide>,
    #[schemars(
        description = "How the slides look. Left out, the deck keeps the theme it has, and a new deck is a sketch."
    )]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub theme: Option<SlideTheme>,
    #[schemars(
        description = "The color of every Lucide icon in the outline. Left out, it follows the theme: blue in a sketch. Logos and library items keep their own colors."
    )]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub icon_color: Option<IconColor>,
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct OutlineSlide {
    #[schemars(
        description = "Your own short name for the slide, such as \"goals\". Applying an outline again updates the slide with the same key instead of adding a copy."
    )]
    pub key: String,
    #[schemars(
        description = "How the slide is laid out. Left out, it follows the content: a picture, chart, number, comparison, steps, diagram, cards, bullets, your own shapes, or a title slide."
    )]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub layout: Option<SlideLayout>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub title: Option<String>,
    #[schemars(description = "A line under the title, on title and section slides.")]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub subtitle: Option<String>,
    #[schemars(
        description = "An icon above the title of a title or section slide, or beside the title of any other slide: \"lucide:rocket\", \"thesvg:github\" or \"library:Cat\". find_icons gives the names."
    )]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub icon: Option<String>,
    #[schemars(
        description = "One line each, shown under the title. Keep each under about 12 words."
    )]
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub bullets: Vec<OutlineBullet>,
    #[schemars(description = "Two to six short points side by side, each with a large icon.")]
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub cards: Vec<OutlineCard>,
    #[schemars(
        description = "A Mermaid diagram, such as \"flowchart LR\\n  A[Phone] --> B[Desktop]\". Flowcharts, sequence and class diagrams become shapes you can edit."
    )]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub diagram: Option<String>,
    #[schemars(description = "Numbers drawn as bars, lines or parts of a whole.")]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub chart: Option<OutlineChart>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub number: Option<OutlineNumber>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub compare: Option<OutlineComparison>,
    #[schemars(description = "Two to six steps in order, such as the dates of a plan.")]
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub steps: Vec<OutlineStep>,
    #[schemars(
        description = "A simple drawing with lines from its parts to their names. On a title slide it stands beside the title, without labels."
    )]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub picture: Option<OutlinePicture>,
    #[schemars(
        description = "Anything else, placed by you: shapes, text, arrows, pictures and icons. They lie on top of the slide's other content, such as an arrow that points at a bar."
    )]
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub shapes: Vec<DrawnShape>,
    #[schemars(description = "Speaker notes, shown to the presenter and on the phone remote.")]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub notes: Option<String>,
    #[schemars(description = "How the slide comes in from the one before it. Default fade.")]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub transition: Option<SlideTransition>,
    #[schemars(description = "Hidden slides stay in the drawing but are skipped when presenting.")]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub hidden: Option<bool>,
    #[schemars(
        description = "Whether the bullets, cards, bars, lines, sides, steps or labels appear one click at a time. Default all at once."
    )]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub build: Option<BulletBuild>,
}
