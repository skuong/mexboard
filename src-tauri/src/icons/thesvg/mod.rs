//! theSVG (https://thesvg.org) brand icons for the Icons tab.
//!
//! theSVG has more than 8,000 brand logos, far too many to bundle with the
//! app, so the catalog and each logo are downloaded the first time they are
//! needed and kept in the app's cache folder for offline use.

mod cache;
mod catalog;
mod commands;
mod download;
mod names;

pub use commands::*;
