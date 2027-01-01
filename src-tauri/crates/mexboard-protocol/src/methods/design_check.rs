use serde::{Deserialize, Serialize};

/// Something on the slides that breaks a rule of the slide design guide.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct DesignProblem {
    /// The key of the slide to fix. Left out when it's about the whole deck.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub slide_key: Option<String>,
    pub rule: DesignRule,
    /// What's wrong and how to fix it.
    pub advice: String,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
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
