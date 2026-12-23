//! Renaming a drawing's file, as the name chip in the Draw window does.

use serde::{Deserialize, Serialize};

use super::Method;

pub struct RenameDrawing;

impl Method for RenameDrawing {
    const NAME: &'static str = "drawing.rename";
    type Params = RenameDrawingParams;
    type Output = RenamedDrawing;
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct RenameDrawingParams {
    /// The drawing's name now, with or without `.excalidraw`.
    pub drawing: String,
    /// Its new name, with or without `.excalidraw`. Another drawing may not have it.
    pub new_name: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct RenamedDrawing {
    /// The file name it had, such as `Roadmap.excalidraw`.
    pub previous: String,
    /// The file name it has now.
    pub drawing: String,
}
