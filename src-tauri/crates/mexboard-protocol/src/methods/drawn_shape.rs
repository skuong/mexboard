use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

use super::drawn_shape_kind::DrawnShapeKind;
use super::drawn_shape_style::{DrawnAlign, DrawnEffect, DrawnFont};

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[schemars(
    description = "One thing an agent places on a slide itself. A slide is 1600 wide and 900 high, and x and y count from its top left corner. Shapes later in the list lie on top."
)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct DrawnShape {
    pub kind: DrawnShapeKind,
    #[schemars(
        description = "Your name for the shape. An arrow's `from` and `to` use it, and with the morph transition a shape moves from the one with the same id on the slide before."
    )]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub id: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub x: Option<f64>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub y: Option<f64>,
    #[schemars(description = "On text and titles, the width where lines wrap.")]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub width: Option<f64>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub height: Option<f64>,
    #[schemars(
        description = "The points of a line or an arrow, such as [[100, 200], [400, 200]]."
    )]
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub points: Vec<[f64; 2]>,
    #[schemars(
        description = "The id of the shape an arrow starts at. Mexboard finds the edge, and the arrow follows when the person moves the shape."
    )]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub from: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub to: Option<String>,
    #[schemars(description = "Draws a line or an arrow as a smooth curve through its points.")]
    #[serde(default, skip_serializing_if = "is_false")]
    pub curved: bool,
    #[schemars(
        description = "The words of a text, or the words in the middle of a rectangle, ellipse or diamond. Mexboard measures and wraps them."
    )]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub text: Option<String>,
    #[schemars(
        description = "Default 36, or 64 for a title. Keep it at 28 or more, and never under 20."
    )]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub font_size: Option<f64>,
    #[schemars(description = "Left out, it follows the theme.")]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub font: Option<DrawnFont>,
    #[schemars(description = "Default left, or center inside a shape.")]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub align: Option<DrawnAlign>,
    #[schemars(
        description = "The color of the words. Every color is one of the theme's own, which are ink, muted, accent, onAccent, soft, paper, deep, quiet and background, or a hex color such as \"#2f9e44\"."
    )]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub color: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub fill: Option<String>,
    #[schemars(
        description = "The color of the line. Left out, a shape without a fill, a line and an arrow are ink."
    )]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub stroke: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub stroke_width: Option<f64>,
    #[serde(default, skip_serializing_if = "is_false")]
    pub dashed: bool,
    #[serde(default, skip_serializing_if = "is_false")]
    pub hatched: bool,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub corner_radius: Option<f64>,
    #[schemars(description = "From 0 to 1.")]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub opacity: Option<f64>,
    #[schemars(description = "In degrees, clockwise around the middle of the shape.")]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub rotation: Option<f64>,
    #[schemars(
        description = "The SVG of a picture, as in `picture`. It fills the area and keeps its proportions."
    )]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub drawing: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub icon: Option<String>,
    #[schemars(
        description = "Shapes with the same group name move and resize together in the editor."
    )]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub group: Option<String>,
    #[schemars(
        description = "The click that shows it, from 1. Left out, it's there from the start. On one click Mexboard plays shapes first, then lines and arrows, then text."
    )]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub click: Option<u32>,
    #[schemars(
        description = "How it appears on its click. Left out, lines and arrows are drawn and the rest fades in."
    )]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub effect: Option<DrawnEffect>,
}

fn is_false(value: &bool) -> bool {
    !value
}
