//! One type per method. The app implements each one, and clients call them
//! through the same types.

pub mod app;
pub mod clip;
pub mod clip_actions;
pub mod deck_outline;
pub mod doctor;
pub mod drawing;
pub mod drawing_changes;
pub mod drawing_rename;
pub mod drawing_render;
pub mod drawing_view;
pub mod icons;
pub mod library;
pub mod library_items;
pub mod outline_icons;
pub mod paste_clips;
pub mod saving;
pub mod send_files;
pub mod settings;

use serde::de::DeserializeOwned;
use serde::{Deserialize, Serialize};

/// A method the app answers.
pub trait Method {
    /// The method name sent on the wire, such as `clip.list`.
    const NAME: &'static str;
    type Params: Serialize + DeserializeOwned;
    type Output: Serialize + DeserializeOwned;
}

/// Parameters or a result with nothing in them.
#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq, Eq)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
pub struct Empty {}
