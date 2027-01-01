use schemars::JsonSchema;
use serde::{Deserialize, Serialize};

use super::Method;

pub struct FindIcons;

impl Method for FindIcons {
    const NAME: &'static str = "icon.find";
    type Params = FindIconsParams;
    type Output = FoundIcons;
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct FindIconsParams {
    #[schemars(
        description = "One entry for each icon you need, in one or two words, such as [\"speed\", \"security\", \"github\"]."
    )]
    pub queries: Vec<String>,
    #[schemars(
        description = "The most Lucide icons, logos and library items for each query, 1 to 20. Default 5."
    )]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub limit: Option<u32>,
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct FoundIcons {
    pub results: Vec<IconMatches>,
    #[schemars(description = "Why logos are missing, such as no internet for theSVG's list.")]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub logos_problem: Option<String>,
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct IconMatches {
    pub query: String,
    #[schemars(
        description = "Names to use as they are, such as `lucide:gauge`, best match first."
    )]
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub lucide: Vec<String>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub logos: Vec<LogoMatch>,
    #[schemars(
        description = "Logos that match but have brand-only or unclear license terms. The person shows them in Mexboard's Icons tab, under theSVG > Licenses."
    )]
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub hidden_logos: Vec<String>,
    #[schemars(description = "Items in the person's Excalidraw library, such as `library:Cat`.")]
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub library_items: Vec<String>,
}

#[derive(Debug, Clone, JsonSchema, Serialize, Deserialize)]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct LogoMatch {
    #[schemars(description = "The name to use, such as `thesvg:github`.")]
    pub icon: String,
    pub title: String,
    #[schemars(description = "Other versions, used as `thesvg:github/wordmark`.")]
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub versions: Vec<String>,
    #[schemars(description = "The license theSVG records for the logo.")]
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub license: Option<String>,
    #[schemars(
        description = "The license asks for the author's credit, such as in the speaker notes."
    )]
    #[serde(default)]
    pub credit_required: bool,
}
