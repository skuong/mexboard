use std::path::PathBuf;

use clap::Args;
use mexboard_protocol::methods::library_items::{RenderLibraryItems, RenderLibraryItemsParams};

use crate::commands::drawing::DRAWING_TIMEOUT_SECONDS;
use crate::commands::png_output::PngOutput;
use crate::commands::Context;
use crate::error::CliResult;

#[derive(Debug, Args)]
#[command(after_help = "Examples:\n  mxb library render -o library.png\n  \
    mxb library render library:Cat library:Dog -o pets.png")]
pub struct RenderArgs {
    #[arg(
        value_name = "ICON",
        help = "The items to show, up to 24; left out, --search and --offset pick them"
    )]
    pub items: Vec<String>,
    #[arg(
        short,
        long,
        help = "Show only items whose name or text has these words"
    )]
    pub search: Option<String>,
    #[arg(
        long,
        default_value_t = 0,
        help = "Skip this many items first, for the next picture"
    )]
    pub offset: u32,
    #[arg(
        short,
        long,
        value_name = "PATH",
        help = "Where to save the PNG; `-` writes it to stdout"
    )]
    pub output: PathBuf,
}

pub fn run(args: &RenderArgs, context: &Context) -> CliResult<()> {
    let output = PngOutput::to(&args.output)?;
    let params = RenderLibraryItemsParams {
        items: args.items.clone(),
        search: args.search.clone(),
        offset: Some(args.offset),
    };
    let picture = context
        .connect_with_timeout(DRAWING_TIMEOUT_SECONDS)?
        .call::<RenderLibraryItems>(&params)?;
    output.write(&picture.png_base64)?;
    if output.is_stdout() {
        return Ok(());
    }
    for (index, item) in picture.items.iter().enumerate() {
        context
            .output
            .note(&format!("{}. {}", index + 1, item.icon));
    }
    context.output.note(&format!(
        "Saved {}, with {} of {} items.",
        args.output.display(),
        picture.items.len(),
        picture.total
    ));
    Ok(())
}
