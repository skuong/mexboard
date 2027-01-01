use serde::{Deserialize, Serialize};

/// One number the slide is about, drawn very large.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct OutlineNumber {
    /// The number as people read it, such as "$18,400" or "3 in 4".
    pub value: String,
    /// What it counts, in a few words.
    pub label: String,
    /// One short line that puts it in proportion, such as "Up 12% in one year".
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub detail: Option<String>,
}

/// Two or three choices side by side.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct OutlineComparison {
    /// Two or three.
    pub sides: Vec<ComparedSide>,
    /// The title of the side the slide argues for. It gets the strong color.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub highlight: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct ComparedSide {
    pub title: String,
    /// The figure that decides it, such as "$62,000", drawn large.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub value: Option<String>,
    /// Up to four short points, in the same order on every side.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub points: Vec<String>,
}

/// One step of a plan or a story, in order.
#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct OutlineStep {
    /// A date or a short name, such as "March" or "Check".
    pub title: String,
    /// What happens, in a few words.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub text: Option<String>,
}
