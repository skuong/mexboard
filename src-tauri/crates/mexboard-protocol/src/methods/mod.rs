//! One type per method. The app implements each one, and clients call them
//! through the same types.

pub mod app;
pub mod clip;
pub mod clip_actions;
pub mod doctor;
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
pub struct Empty {}
