//! Pictures of a drawing, so an agent can look at what it made.

use serde::{Deserialize, Serialize};

use super::Method;

pub struct RenderDrawing;

impl Method for RenderDrawing {
    const NAME: &'static str = "drawing.render";
    type Params = RenderDrawingParams;
    type Output = RenderedDrawing;
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct RenderDrawingParams {
    pub drawing: String,
    /// One slide: its number such as "2", its key, or its name. Left out,
    /// the whole drawing.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub slide: Option<String>,
    /// The longest side in pixels, 200 to 2400. Default 1200.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub max_size: Option<u32>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct RenderedDrawing {
    /// A PNG image, base64-encoded.
    pub png_base64: String,
    pub width: u32,
    pub height: u32,
}
