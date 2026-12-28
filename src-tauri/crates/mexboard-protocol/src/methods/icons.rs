//! Finding icons for slides: Lucide icons, theSVG logos and the items in the
//! person's Excalidraw library.

use serde::{Deserialize, Serialize};

use super::Method;

pub struct FindIcons;

impl Method for FindIcons {
    const NAME: &'static str = "icon.find";
    type Params = FindIconsParams;
    type Output = FoundIcons;
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct FindIconsParams {
    /// One entry for each icon you need, in one or two words, such as
    /// ["speed", "security", "github"].
    pub queries: Vec<String>,
    /// The most Lucide icons, logos and library items for each query, 1 to 20.
    /// Default 5.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub limit: Option<u32>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct FoundIcons {
    pub results: Vec<IconMatches>,
    /// Why logos are missing, such as no internet for theSVG's list.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub logos_problem: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct IconMatches {
    pub query: String,
    /// Names to use as they are, such as `lucide:gauge`, best match first.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub lucide: Vec<String>,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub logos: Vec<LogoMatch>,
    /// Logos that match but have brand-only or unclear license terms. The
    /// person shows them in Mexboard's Icons tab, under theSVG > Licenses.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub hidden_logos: Vec<String>,
    /// Items in the person's Excalidraw library, such as `library:Cat`.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub library_items: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[serde(rename_all = "camelCase")]
pub struct LogoMatch {
    /// The name to use, such as `thesvg:github`.
    pub icon: String,
    pub title: String,
    /// Other versions, used as `thesvg:github/wordmark`.
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    pub versions: Vec<String>,
    /// The license theSVG records for the logo.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub license: Option<String>,
    /// The license asks for the author's credit, such as in the speaker notes.
    #[serde(default)]
    pub credit_required: bool,
}
