//! Publishing presentations to the public slide library on mexboard.com, and
//! copying decks and templates from it. The webview builds and uploads the
//! public copy; this side remembers which drawing became which public deck and
//! saves copies.

mod drawing_download;
pub mod library_copy;
pub mod local_publications;
pub mod publication_commands;
pub mod template_drawing;
