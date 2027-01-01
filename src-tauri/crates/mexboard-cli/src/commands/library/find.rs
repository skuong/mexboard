use clap::Args;
use mexboard_protocol::methods::library::{FindLibraries, FindLibrariesParams};

use crate::commands::drawing::DRAWING_TIMEOUT_SECONDS;
use crate::commands::Context;
use crate::error::CliResult;
use crate::output::table::Table;

#[derive(Debug, Args)]
#[command(after_help = "Example:\n  mxb library find aws architecture")]
pub struct FindArgs {
    #[arg(
        required = true,
        value_name = "WORD",
        help = "Words about the shapes you need"
    )]
    pub words: Vec<String>,
    #[arg(short = 'n', long, default_value_t = 5, value_parser = clap::value_parser!(u32).range(1..=20), help = "The most libraries to show, 1 to 20")]
    pub limit: u32,
}

pub fn run(args: &FindArgs, context: &Context) -> CliResult<()> {
    let params = FindLibrariesParams {
        query: args.words.join(" "),
        limit: Some(args.limit),
    };
    let found = context
        .connect_with_timeout(DRAWING_TIMEOUT_SECONDS)?
        .call::<FindLibraries>(&params)?;
    if context.output.is_json() {
        context
            .output
            .print_json("mexboard.library.find/v1", &found);
        return Ok(());
    }
    if found.libraries.is_empty() {
        context
            .output
            .note("No library matches. Try fewer or other words.");
        return Ok(());
    }
    let mut table = Table::new(vec!["SOURCE", "NAME", "ABOUT"]);
    for library in found.libraries {
        table.add_row(vec![library.source, library.name, library.description]);
    }
    table.print(context.output);
    context
        .output
        .note("Add one with `mxb library add <SOURCE>`.");
    Ok(())
}
