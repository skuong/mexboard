use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub enum SlideTransition {
    Cut,
    Fade,
    Fly,
    Zoom,
    /// Moves shapes that appear on both slides to their new place.
    Morph,
}

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub enum TransitionEasing {
    /// The curve that suits the transition.
    #[default]
    Automatic,
    /// Starts and ends slowly, for things that move from place to place.
    EaseInOut,
    /// Starts fast and slows down, for things that arrive.
    EaseOut,
    /// Starts slowly and speeds up, for things that leave.
    EaseIn,
    /// The same speed all the way.
    Linear,
}
