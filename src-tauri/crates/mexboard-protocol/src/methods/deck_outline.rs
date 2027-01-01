use serde::{Deserialize, Serialize};

use super::drawn_shape::DrawnShape;
use super::outline_blocks::{OutlineComparison, OutlineNumber, OutlineStep};
use super::outline_chart::OutlineChart;
use super::outline_icons::{IconColor, OutlineBullet, OutlineCard};
use super::outline_picture::OutlinePicture;
use super::slide_theme::SlideTheme;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct DeckOutline {
    /// New slides go at the end of the deck, in this order. Slides already in
    /// the drawing keep their place; move one with update_slide.
    pub slides: Vec<OutlineSlide>,
    /// How the slides look. Left out, the deck keeps the theme it has, and a new
    /// deck is a sketch.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub theme: Option<SlideTheme>,
    /// The color of every Lucide icon in the outline. Left out, it follows the
    /// theme: blue in a sketch. Logos and library items keep their own colors.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub icon_color: Option<IconColor>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct OutlineSlide {
    /// Your own short name for the slide, such as "goals". Applying an outline
    /// again updates the slide with the same key instead of adding a copy.
    pub key: String,
    /// How the slide is laid out. Left out, it follows the content: a picture,
    /// chart, number, comparison, steps, diagram, cards, bullets, your own shapes,
    /// or a title slide.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub layout: Option<SlideLayout>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub title: Option<String>,
    /// A line under the title, on title and section slides.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub subtitle: Option<String>,
    /// An icon above the title of a title or section slide, or beside the
    /// title of any other slide: "lucide:rocket", "thesvg:github" or
    /// "library:Cat". find_icons gives the names.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub icon: Option<String>,
    /// One line each, shown under the title. Keep each under about 12 words.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub bullets: Vec<OutlineBullet>,
    /// Two to six short points side by side, each with a large icon.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub cards: Vec<OutlineCard>,
    /// A Mermaid diagram, such as "flowchart LR\n  A[Phone] --> B[Desktop]".
    /// Flowcharts, sequence and class diagrams become shapes you can edit.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub diagram: Option<String>,
    /// Numbers drawn as bars, lines or parts of a whole.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub chart: Option<OutlineChart>,
    /// One number the slide is about.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub number: Option<OutlineNumber>,
    /// Two or three choices side by side.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub compare: Option<OutlineComparison>,
    /// Two to six steps in order, such as the dates of a plan.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub steps: Vec<OutlineStep>,
    /// A simple drawing with lines from its parts to their names. On a title
    /// slide it stands beside the title, without labels.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub picture: Option<OutlinePicture>,
    /// Anything else, placed by you: shapes, text, arrows, pictures and icons.
    /// They lie on top of the slide's other content, such as an arrow that
    /// points at a bar.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub shapes: Vec<DrawnShape>,
    /// Speaker notes, shown to the presenter and on the phone remote.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub notes: Option<String>,
    /// How the slide comes in from the one before it. Default fade.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub transition: Option<SlideTransition>,
    /// Hidden slides stay in the drawing but are skipped when presenting.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub hidden: Option<bool>,
    /// Whether the bullets, cards, bars, lines, sides, steps or labels appear
    /// one click at a time. Default all at once.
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
    /// A title at the top and cards side by side under it.
    Cards,
    /// A title at the top and the diagram filling the rest.
    Diagram,
    /// A title and a chart.
    Chart,
    /// A title and one very large number.
    Number,
    /// A title and two or three choices side by side.
    Compare,
    /// A title and steps in order.
    Steps,
    /// A title and a drawing with its parts named.
    Picture,
    /// Only the shapes you place, under the title.
    Free,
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

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub enum TransitionEasing {
    /// The curve that suits the transition.
    #[default]
    Automatic,
    /// Starts and ends slowly, for things that move from place to place.
    EaseInOut,
    /// Starts fast and slows down, for things that arrive.
    EaseOut,
    /// Starts slowly and speeds up, for things that leave.
    EaseIn,
    /// The same speed all the way.
    Linear,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub enum BulletBuild {
    /// Everything shows when the slide does.
    AllAtOnce,
    /// Each bullet, card, bar, line, side, step or label appears on its own
    /// click.
    EachBullet,
}
