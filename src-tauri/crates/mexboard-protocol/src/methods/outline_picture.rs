use serde::{Deserialize, Serialize};

/// A simple drawing whose parts have names.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct OutlinePicture {
    /// SVG with a viewBox, made of rect, circle, ellipse, line, polyline,
    /// polygon, path and g. Give each part that a label names an id. Use the
    /// theme's colors in fill and stroke: ink, accent, soft, paper, deep and
    /// quiet.
    pub drawing: String,
    /// Up to six, or eight at the very most. Mexboard draws each line from the part to its words.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub labels: Vec<PictureLabel>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct PictureLabel {
    /// The id of the part in the drawing.
    pub part: String,
    /// The part's name, in one to three words.
    pub text: String,
    /// What it does, in a few words.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub detail: Option<String>,
}
