//! GIFs from KLIPY (https://klipy.com) for the GIF tab.
//!
//! The API calls live here, not in the webview, so the KLIPY key isn't part
//! of the frontend bundle. The frontend only ever sees [`Gif`]: a few URLs
//! and a size per GIF, not KLIPY's full response.

mod api;
mod client;
mod commands;
mod error;
mod gif;
mod paste_file;

pub use commands::*;
