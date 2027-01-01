use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub enum DrawnFont {
    Hand,
    Sans,
    #[schemars(description = "Heavy, for a few large words.")]
    Display,
    #[schemars(description = "Every letter has the same width, for code.")]
    Code,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub enum DrawnAlign {
    Left,
    Center,
    Right,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub enum DrawnEffect {
    #[schemars(description = "Draws the line from its first point to its last.")]
    SketchIn,
    Fade,
    Rise,
    Zoom,
    Pop,
    #[schemars(description = "Uncovers it from left to right.")]
    Wipe,
}
