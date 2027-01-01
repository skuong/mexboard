use serde::{Deserialize, Serialize};

/// The fonts, colors and layout that every slide of a deck shares.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub enum SlideTheme {
    /// Handwriting on the drawing's own background, for team talks and ideas
    /// that are still open.
    Sketch,
    /// Light and plain, with the title beside the content, for boards, clients
    /// and numbers.
    Clean,
    /// Light text on dark blue, for big rooms, science and launches.
    Night,
    /// Heavy capitals on a color band, for pitches, events and schools.
    Poster,
}
