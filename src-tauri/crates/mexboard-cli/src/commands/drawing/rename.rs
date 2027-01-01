use clap::Args;
use mexboard_protocol::methods::drawing_rename::{RenameDrawing, RenameDrawingParams};

use crate::commands::Context;
use crate::error::CliResult;

#[derive(Debug, Args)]
#[command(after_help = "Example:\n  mxb drawing rename Roadmap \"Q1 roadmap\"")]
pub struct RenameArgs {
    #[arg(help = "The drawing's name now, with or without .excalidraw")]
    pub drawing: String,
    #[arg(help = "Its new name, with or without .excalidraw")]
    pub new_name: String,
}

pub fn run(args: &RenameArgs, context: &Context) -> CliResult<()> {
    let params = RenameDrawingParams {
        drawing: args.drawing.clone(),
        new_name: args.new_name.clone(),
    };
    let renamed = context.connect()?.call::<RenameDrawing>(&params)?;
    if context.output.is_json() {
        context
            .output
            .print_json("mexboard.drawing.rename/v1", &renamed);
    } else if renamed.previous == renamed.drawing {
        context
            .output
            .note(&format!("{} already has that name.", renamed.drawing));
    } else {
        context.output.note(&format!(
            "Renamed {} to {}.",
            renamed.previous, renamed.drawing
        ));
    }
    Ok(())
}
