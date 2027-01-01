use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, PartialEq, Eq, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct DesignProblem {
    #[schemars(
        description = "The key of the slide to fix. Left out when it's about the whole deck."
    )]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub slide_key: Option<String>,
    pub rule: DesignRule,
    pub advice: String,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub enum DesignRule {
    MissingTitle,
    LongTitle,
    TopicTitle,
    TooManyBullets,
    LongBullet,
    CrowdedSlide,
    TooManyCards,
    MixedIcons,
    CrowdedChart,
    ChartWithoutHighlight,
    UnevenSides,
    TooManySteps,
    CrowdedPicture,
    HiddenContent,
    OverlappingText,
    LowContrast,
    TextPastShape,
    LargeDiagram,
    SmallText,
    TextPastEdge,
    MostlyEmpty,
    TooManyClicks,
    MissingNotes,
    UnsourcedFigure,
    MissingTitleSlide,
    RepeatedTitle,
    RepeatedLayout,
    TooMuchMotion,
}
