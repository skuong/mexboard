use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct OutlineNumber {
    #[schemars(description = "The number as people read it, such as \"$18,400\" or \"3 in 4\".")]
    pub value: String,
    #[schemars(description = "What it counts, in a few words.")]
    pub label: String,
    #[schemars(
        description = "One short line that puts it in proportion, such as \"Up 12% in one year\"."
    )]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub detail: Option<String>,
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct OutlineComparison {
    pub sides: Vec<ComparedSide>,
    #[schemars(
        description = "The title of the side the slide argues for. It gets the strong color."
    )]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub highlight: Option<String>,
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct ComparedSide {
    pub title: String,
    #[schemars(description = "The figure that decides it, such as \"$62,000\", drawn large.")]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub value: Option<String>,
    #[schemars(description = "Up to four short points, in the same order on every side.")]
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub points: Vec<String>,
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct OutlineStep {
    #[schemars(description = "A date or a short name, such as \"March\" or \"Check\".")]
    pub title: String,
    #[schemars(description = "What happens, in a few words.")]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub text: Option<String>,
}
