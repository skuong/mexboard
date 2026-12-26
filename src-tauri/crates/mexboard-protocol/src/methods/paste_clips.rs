use serde::{Deserialize, Serialize};

use super::clip::ClipRef;
use super::{Empty, Method};

pub struct PasteClips;

impl Method for PasteClips {
    const NAME: &'static str = "clip.pasteTogether";
    type Params = PasteClipsParams;
    type Output = Empty;
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
pub struct PasteClipsParams {
    pub clips: Vec<ClipRef>,
    /// The one last chosen in Mexboard's window when it's missing.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub separator: Option<ClipSeparator>,
}

/// What goes between text clips that are pasted together.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
#[cfg_attr(feature = "clap", derive(clap::ValueEnum))]
#[serde(rename_all = "camelCase")]
pub enum ClipSeparator {
    #[default]
    NewLine,
    BlankLine,
    Space,
    Comma,
}

impl ClipSeparator {
    pub fn text(self) -> &'static str {
        match self {
            Self::NewLine => "\n",
            Self::BlankLine => "\n\n",
            Self::Space => " ",
            Self::Comma => ", ",
        }
    }
}
