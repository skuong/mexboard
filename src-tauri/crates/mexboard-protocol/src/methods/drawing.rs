use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

use super::drawing_view::DrawingView;
use super::{Empty, Method};

pub struct ListDrawings;

impl Method for ListDrawings {
    const NAME: &'static str = "drawing.list";
    type Params = Empty;
    type Output = DrawingList;
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
pub struct DrawingList {
    #[schemars(description = "Newest change first.")]
    pub drawings: Vec<DrawingSummary>,
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct DrawingSummary {
    pub name: String,
    #[schemars(description = "When it last changed, in RFC 3339.")]
    pub modified_at: String,
    #[schemars(description = "Frames in the drawing, hidden slides included.")]
    pub slide_count: u32,
}

pub struct GetDrawing;

impl Method for GetDrawing {
    const NAME: &'static str = "drawing.get";
    type Params = GetDrawingParams;
    type Output = DrawingView;
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct GetDrawingParams {
    #[schemars(description = "The drawing's name, with or without `.excalidraw`.")]
    pub drawing: String,
    #[schemars(
        description = "Also give the outline entry of each slide, and list every element with its place and size, for detailed edits."
    )]
    #[serde(default)]
    pub include_elements: bool,
}

pub struct OpenDrawing;

impl Method for OpenDrawing {
    const NAME: &'static str = "drawing.open";
    type Params = OpenDrawingParams;
    type Output = OpenedDrawing;
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct OpenDrawingParams {
    #[schemars(description = "The drawing's name, with or without `.excalidraw`.")]
    pub drawing: String,
    #[schemars(description = "Start presenting it, full screen, instead of only showing it.")]
    #[serde(default)]
    pub present: bool,
    #[schemars(
        description = "The slide to start from: its number such as \"2\", its key, or its name."
    )]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub slide: Option<String>,
    #[schemars(
        description = "Rehearse alone in the presenter view from the first slide, timing each slide, with nothing shown to the room. Starts presenting by itself."
    )]
    #[serde(default)]
    pub rehearse: bool,
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct OpenedDrawing {
    pub drawing: String,
    pub presenting: bool,
    #[serde(default)]
    pub rehearsing: bool,
}
