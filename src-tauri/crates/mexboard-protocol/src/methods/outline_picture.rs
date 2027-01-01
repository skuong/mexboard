use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct OutlinePicture {
    #[schemars(
        description = "SVG with a viewBox, made of rect, circle, ellipse, line, polyline, polygon, path and g. Give each part that a label names an id. Use the theme's colors in fill and stroke: ink, accent, soft, paper, deep and quiet."
    )]
    pub drawing: String,
    #[schemars(
        description = "Up to six, or eight at the very most. Mexboard draws each line from the part to its words."
    )]
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub labels: Vec<PictureLabel>,
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct PictureLabel {
    #[schemars(description = "The id of the part in the drawing.")]
    pub part: String,
    #[schemars(description = "The part's name, in one to three words.")]
    pub text: String,
    #[schemars(description = "What it does, in a few words.")]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub detail: Option<String>,
}
