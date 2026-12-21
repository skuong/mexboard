use std::io::{IsTerminal, Write};
use std::path::PathBuf;

use base64::Engine;
use clap::Args;
use mexboard_protocol::methods::drawing_render::{RenderDrawing, RenderDrawingParams};
use mexboard_protocol::ErrorCode;

use super::DRAWING_TIMEOUT_SECONDS;
use crate::commands::Context;
use crate::error::{CliError, CliResult};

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
    let to_stdout = args.output.as_os_str() == "-";
    if to_stdout && std::io::stdout().is_terminal() {
        return Err(CliError::new(
            ErrorCode::InvalidRequest,
            "A PNG can't be shown in a terminal.",
        )
        .with_hint("Pipe it somewhere, such as `| wl-copy`, or save it with -o slide.png."));
    }
    let params = RenderDrawingParams {
        drawing: args.drawing.clone(),
        slide: args.slide.clone(),
        max_size: Some(args.size),
    };
    let image = context
        .connect_with_timeout(DRAWING_TIMEOUT_SECONDS)?
        .call::<RenderDrawing>(&params)?;
    let png = base64::engine::general_purpose::STANDARD
        .decode(&image.png_base64)
        .map_err(|error| CliError::internal(format!("The app sent a broken picture: {error}")))?;
    if to_stdout {
        std::io::stdout()
            .write_all(&png)
            .map_err(|error| CliError::internal(error.to_string()))?;
    } else {
        std::fs::write(&args.output, &png).map_err(|error| {
            CliError::internal(format!("Couldn't save {}: {error}", args.output.display()))
        })?;
        let saved = format!(
            "Saved {} ({} x {}).",
            args.output.display(),
            image.width,
            image.height
        );
        context.output.note(&saved);
    }
    Ok(())
}
