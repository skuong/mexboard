use clap::Args;
use mexboard_protocol::methods::drawing::{OpenDrawing, OpenDrawingParams};

use super::DRAWING_TIMEOUT_SECONDS;
use crate::commands::Context;
use crate::error::CliResult;

#[derive(Debug, Args)]
pub struct PresentArgs {
    #[arg(help = "The drawing's name, with or without .excalidraw")]
    pub drawing: String,
    #[arg(
        long,
        help = "The slide to start from: its number, its outline key, or its name"
    )]
    pub slide: Option<String>,
    #[arg(
        long,
        conflicts_with = "slide",
        help = "Rehearse alone in the presenter view, timing each slide, from the first slide"
    )]
    pub rehearse: bool,
}

pub fn open(drawing: &str, context: &Context) -> CliResult<()> {
    let params = OpenDrawingParams {
        drawing: drawing.to_string(),
        present: false,
        slide: None,
        rehearse: false,
    };
    let opened = context.connect()?.call::<OpenDrawing>(&params)?;
    context
        .output
        .note(&format!("Opened {} in the Draw window.", opened.drawing));
    Ok(())
}

pub fn present(args: &PresentArgs, context: &Context) -> CliResult<()> {
    let params = OpenDrawingParams {
        drawing: args.drawing.clone(),
        present: true,
        slide: args.slide.clone(),
        rehearse: args.rehearse,
    };
    let opened = context
        .connect_with_timeout(DRAWING_TIMEOUT_SECONDS)?
        .call::<OpenDrawing>(&params)?;
    let started = if opened.rehearsing {
        "Rehearsing"
    } else {
        "Presenting"
    };
    context
        .output
        .note(&format!("{started} {}. Press Esc to end.", opened.drawing));
    Ok(())
}
