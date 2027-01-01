use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

use super::Method;

pub struct RenameDrawing;

impl Method for RenameDrawing {
    const NAME: &'static str = "drawing.rename";
    type Params = RenameDrawingParams;
    type Output = RenamedDrawing;
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct RenameDrawingParams {
    #[schemars(description = "The drawing's name now, with or without `.excalidraw`.")]
    pub drawing: String,
    #[schemars(
        description = "Its new name, with or without `.excalidraw`. Another drawing may not have it."
    )]
    pub new_name: String,
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct RenamedDrawing {
    pub previous: String,
    #[schemars(description = "The file name it has now.")]
    pub drawing: String,
}
