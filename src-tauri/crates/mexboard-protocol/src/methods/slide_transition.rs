use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub enum SlideTransition {
    Cut,
    Fade,
    Fly,
    Zoom,
    #[schemars(description = "Moves shapes that appear on both slides to their new place.")]
    Morph,
}

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub enum TransitionEasing {
    #[schemars(description = "The curve that suits the transition.")]
    #[default]
    Automatic,
    EaseInOut,
    EaseOut,
    EaseIn,
    Linear,
}
