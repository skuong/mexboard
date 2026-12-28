//! `mxb library`: the Excalidraw library in the Draw window.

mod add;
mod find;
mod list;
mod render;

use clap::Subcommand;

use super::Context;
use crate::error::CliResult;

#[derive(Debug, Subcommand)]
pub enum LibraryCommand {
    /// Search the public libraries on libraries.excalidraw.com
    Find(find::FindArgs),
    /// Add a public library to your Excalidraw library
    Add(add::AddArgs),
    /// The items in your Excalidraw library
    #[command(visible_alias = "ls")]
    List(list::ListArgs),
    /// Save a PNG that shows items in your library, numbered
    Render(render::RenderArgs),
}

pub fn run(command: LibraryCommand, context: &Context) -> CliResult<()> {
    match command {
        LibraryCommand::Find(args) => find::run(&args, context),
        LibraryCommand::Add(args) => add::run(&args, context),
        LibraryCommand::List(args) => list::run(&args, context),
        LibraryCommand::Render(args) => render::run(&args, context),
    }
}
