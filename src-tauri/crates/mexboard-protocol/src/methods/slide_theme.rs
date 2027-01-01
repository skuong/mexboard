use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub enum SlideTheme {
    #[schemars(
        description = "Handwriting on the drawing's own background, for team talks and ideas that are still open."
    )]
    Sketch,
    #[schemars(
        description = "Light and plain, with the title beside the content, for boards, clients and numbers."
    )]
    Clean,
    #[schemars(description = "Light text on dark blue, for big rooms, science and launches.")]
    Night,
    #[schemars(description = "Heavy capitals on a color band, for pitches, events and schools.")]
    Poster,
}
