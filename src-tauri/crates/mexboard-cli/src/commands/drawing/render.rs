use std::path::PathBuf;

use clap::Args;
use mexboard_protocol::methods::drawing_render::{RenderDrawing, RenderDrawingParams};

use super::DRAWING_TIMEOUT_SECONDS;
use crate::commands::png_output::PngOutput;
use crate::commands::Context;
use crate::error::CliResult;

#[derive(Debug, Args)]
#[command(
    after_help = "Examples:\n  mxb drawing render Roadmap --slide 2 -o slide2.png\n  \
    mxb drawing render Roadmap -o - | wl-copy"
)]
pub struct RenderArgs {
    /// The drawing's name, with or without .excalidraw
    pub drawing: String,
    /// One slide: its number, its outline key, or its name
    #[arg(long)]
    pub slide: Option<String>,
    /// The longest side in pixels, 200 to 2400
    #[arg(long, value_name = "PIXELS", default_value_t = 1200)]
    pub size: u32,
    /// Where to save the PNG; `-` writes it to stdout
    #[arg(short, long, value_name = "PATH")]
    pub output: PathBuf,
}

pub fn run(args: &RenderArgs, context: &Context) -> CliResult<()> {
    let output = PngOutput::to(&args.output)?;
    let params = RenderDrawingParams {
        drawing: args.drawing.clone(),
        slide: args.slide.clone(),
        max_size: Some(args.size),
    };
    let image = context
        .connect_with_timeout(DRAWING_TIMEOUT_SECONDS)?
        .call::<RenderDrawing>(&params)?;
    output.write(&image.png_base64)?;
    if !output.is_stdout() {
        context.output.note(&format!(
            "Saved {} ({} x {}).",
            args.output.display(),
            image.width,
            image.height
        ));
    }
    Ok(())
}
