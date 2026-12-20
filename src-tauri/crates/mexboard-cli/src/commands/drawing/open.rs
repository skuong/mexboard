use clap::Args;
use mexboard_protocol::methods::drawing::{OpenDrawing, OpenDrawingParams};

use super::DRAWING_TIMEOUT_SECONDS;
use crate::commands::Context;
use crate::error::CliResult;

#[derive(Debug, Args)]
pub struct PresentArgs {
    /// The drawing's name, with or without .excalidraw
    pub drawing: String,
    /// The slide to start from: its number, its outline key, or its name
    #[arg(long)]
    pub slide: Option<String>,
}

pub fn open(drawing: &str, context: &Context) -> CliResult<()> {
    let params = OpenDrawingParams {
        drawing: drawing.to_string(),
        present: false,
        slide: None,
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
    };
    let opened = context
        .connect_with_timeout(DRAWING_TIMEOUT_SECONDS)?
        .call::<OpenDrawing>(&params)?;
    context
        .output
        .note(&format!("Presenting {}. Press Esc to end.", opened.drawing));
    Ok(())
}
