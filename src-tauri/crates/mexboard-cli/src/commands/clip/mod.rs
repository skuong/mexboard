//! `mxb clip`: the clipboard history.

mod add;
mod change;
mod clear;
mod get;
mod list;
mod paste;
mod summary;

use clap::{Args, Subcommand};
use mexboard_protocol::methods::clip::ClipRef;

use super::Context;
use crate::clip_ref::parse_clip_ref;
use crate::error::CliResult;

#[derive(Debug, Subcommand)]
pub enum ClipCommand {
    /// List clips, newest first
    #[command(visible_alias = "ls")]
    List(list::ListArgs),
    /// Print a clip's full content
    Get(get::GetArgs),
    /// Copy text to the clipboard and save it in the history
    Add(add::AddArgs),
    /// Copy an older clip back to the clipboard
    Copy(OneClip),
    /// Paste one or more clips into the focused app, in the order given
    Paste(paste::PasteArgs),
    /// Pin a clip as a favorite, so clearing the history keeps it
    Pin(OneClip),
    /// Unpin a favorite
    Unpin(OneClip),
    /// Delete one clip
    #[command(visible_alias = "rm")]
    Delete(OneClip),
    /// Delete the history. Favorites are kept unless you add --include-favorites
    Clear(clear::ClearArgs),
}

/// A command that acts on one clip.
#[derive(Debug, Args)]
pub struct OneClip {
    /// The clip's id, such as 412, or its place in the history, such as @1
    #[arg(value_parser = parse_clip_ref)]
    pub clip: ClipRef,
}

pub fn run(command: ClipCommand, context: &Context) -> CliResult<()> {
    match command {
        ClipCommand::List(args) => list::run(&args, context),
        ClipCommand::Get(args) => get::run(&args, context),
        ClipCommand::Add(args) => add::add(&args, context),
        ClipCommand::Copy(one) => change::copy(one.clip, context),
        ClipCommand::Paste(args) => paste::run(&args, context),
        ClipCommand::Pin(one) => change::set_favorite(one.clip, true, context),
        ClipCommand::Unpin(one) => change::set_favorite(one.clip, false, context),
        ClipCommand::Delete(one) => change::delete(one.clip, context),
        ClipCommand::Clear(args) => clear::run(&args, context),
    }
}
