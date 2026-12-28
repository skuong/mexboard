//! What the app does for each method. Handlers reuse the app's own code, so
//! a clip copied from `mxb` behaves like one picked in the window.

pub mod app_actions;
mod clip_lookup;
pub mod clip_read;
pub mod clip_write;
pub mod doctor;
mod drawing_files;
pub mod drawing_names;
pub mod drawings;
mod errors;
pub mod libraries;
pub mod send_files;
pub mod settings;
pub mod status;
