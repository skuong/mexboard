use serde::{Deserialize, Serialize};

/// One thing an agent places on a slide itself. A slide is 1600 wide and 900
/// high, and x and y count from its top left corner. Shapes later in the list
/// lie on top.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct DrawnShape {
    pub kind: DrawnShapeKind,
    /// Your name for the shape. An arrow's `from` and `to` use it, and with the
    /// morph transition a shape moves from the one with the same id on the slide
    /// before.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub id: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub x: Option<f64>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub y: Option<f64>,
    /// On text and titles, the width where lines wrap.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub width: Option<f64>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub height: Option<f64>,
    /// The points of a line or an arrow, such as [[100, 200], [400, 200]].
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub points: Vec<[f64; 2]>,
    /// The id of the shape an arrow starts at. Mexboard finds the edge, and the
    /// arrow follows when the person moves the shape.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub from: Option<String>,
    /// The id of the shape an arrow points to.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub to: Option<String>,
    /// Draws a line or an arrow as a smooth curve through its points.
    #[serde(default, skip_serializing_if = "is_false")]
    pub curved: bool,
    /// The words of a text, or the words in the middle of a rectangle, ellipse
    /// or diamond. Mexboard measures and wraps them.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub text: Option<String>,
    /// Default 36, or 64 for a title. Keep it at 28 or more, and never under 20.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub font_size: Option<f64>,
    /// Left out, it follows the theme.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub font: Option<DrawnFont>,
    /// Default left, or center inside a shape.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub align: Option<DrawnAlign>,
    /// The color of the words. Every color is one of the theme's own, which are
    /// ink, muted, accent, onAccent, soft, paper, deep, quiet and background, or
    /// a hex color such as "#2f9e44".
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub color: Option<String>,
    /// The color inside the shape. Left out, it's empty.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub fill: Option<String>,
    /// The color of the line. Left out, a shape without a fill, a line and an
    /// arrow are ink.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub stroke: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub stroke_width: Option<f64>,
    #[serde(default, skip_serializing_if = "is_false")]
    pub dashed: bool,
    /// Fills the shape with hand-drawn lines.
    #[serde(default, skip_serializing_if = "is_false")]
    pub hatched: bool,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub corner_radius: Option<f64>,
    /// From 0 to 1.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub opacity: Option<f64>,
    /// In degrees, clockwise around the middle of the shape.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub rotation: Option<f64>,
    /// The SVG of a picture, as in `picture`. It fills the area and keeps its
    /// proportions.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub drawing: Option<String>,
    /// The name of an icon, such as "lucide:rocket".
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub icon: Option<String>,
    /// Shapes with the same group name move and resize together in the editor.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub group: Option<String>,
    /// The click that shows it, from 1. Left out, it's there from the start. On
    /// one click Mexboard plays shapes first, then lines and arrows, then text.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub click: Option<u32>,
    /// How it appears on its click. Left out, lines and arrows are drawn and the
    /// rest fades in.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub effect: Option<DrawnEffect>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub enum DrawnShapeKind {
    Rectangle,
    Ellipse,
    Diamond,
    /// Needs points. With a fill, it's closed into a shape.
    Line,
    /// Needs points, or from and to.
    Arrow,
    /// Needs x, y and text.
    Text,
    /// Puts the slide's own title here, in place of where Mexboard would draw
    /// it.
    Title,
    /// Needs an area and a drawing.
    Picture,
    /// Needs x, y, width and an icon.
    Icon,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub enum DrawnFont {
    Hand,
    Sans,
    /// Heavy, for a few large words.
    Display,
    /// Every letter has the same width, for code.
    Code,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub enum DrawnAlign {
    Left,
    Center,
    Right,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub enum DrawnEffect {
    /// Draws the line from its first point to its last.
    SketchIn,
    Fade,
    Rise,
    Zoom,
    Pop,
    /// Uncovers it from left to right.
    Wipe,
}

fn is_false(value: &bool) -> bool {
    !value
}
