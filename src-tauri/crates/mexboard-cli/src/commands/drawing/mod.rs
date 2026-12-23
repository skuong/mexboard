//! `mxb drawing` and `mxb present`: the drawings in Mexboard's Draw window.

mod list;
mod open;
mod rename;
mod render;
mod show;

use clap::{Args, Subcommand};

use super::Context;
use crate::error::CliResult;

pub use open::{present, PresentArgs};

/// Laying out slides and drawing pictures can take longer than other calls.
pub const DRAWING_TIMEOUT_SECONDS: u64 = 60;

#[derive(Debug, Subcommand)]
pub enum DrawingCommand {
    /// Drawings, newest change first, with their slide counts
    #[command(visible_alias = "ls")]
    List,
    /// A drawing's slides: names, keys, text and settings
    Show(show::ShowArgs),
    /// Open a drawing in the Draw window
    Open(OneDrawing),
    /// Save a PNG of a drawing or one of its slides
    Render(render::RenderArgs),
    /// Give a drawing a new name
    Rename(rename::RenameArgs),
}

#[derive(Debug, Args)]
pub struct OneDrawing {
    /// The drawing's name, with or without .excalidraw
    pub drawing: String,
}

pub fn run(command: DrawingCommand, context: &Context) -> CliResult<()> {
    match command {
        DrawingCommand::List => list::run(context),
        DrawingCommand::Show(args) => show::run(&args, context),
        DrawingCommand::Open(one) => open::open(&one.drawing, context),
        DrawingCommand::Render(args) => render::run(&args, context),
        DrawingCommand::Rename(args) => rename::run(&args, context),
    }
}
