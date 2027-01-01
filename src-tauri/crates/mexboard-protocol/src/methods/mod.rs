pub mod app;
pub mod clip;
pub mod clip_actions;
pub mod deck_outline;
pub mod design_check;
pub mod doctor;
pub mod drawing;
pub mod drawing_changes;
pub mod drawing_rename;
pub mod drawing_render;
pub mod drawing_view;
pub mod drawn_shape;
pub mod drawn_shape_kind;
pub mod drawn_shape_style;
pub mod icons;
pub mod library;
pub mod library_items;
pub mod outline_blocks;
pub mod outline_chart;
pub mod outline_icons;
pub mod outline_picture;
pub mod paste_clips;
pub mod saving;
pub mod send_files;
pub mod settings;
pub mod slide_layout;
pub mod slide_theme;
pub mod slide_transition;

use serde::de::DeserializeOwned;
use serde::{Deserialize, Serialize};

pub trait Method {
    const NAME: &'static str;
    type Params: Serialize + DeserializeOwned;
    type Output: Serialize + DeserializeOwned;
}

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq, Eq)]
#[cfg_attr(feature = "schema", derive(schemars::JsonSchema))]
#[cfg_attr(feature = "specta", derive(specta::Type))]
pub struct Empty {}
