use clap::Args;
use mexboard_protocol::methods::clip_actions::{ClearClips, ClearClipsOutput, ClearClipsParams};

use crate::commands::clip::summary::clip_count;
use crate::commands::Context;
use crate::confirm::ask_before;
use crate::error::CliResult;

#[derive(Debug, Args)]
pub struct ClearArgs {
    #[arg(long, alias = "include-favorites", help = "Delete pinned clips too")]
    pub include_pinned: bool,
    #[arg(long, help = "Say how many clips would be deleted, and delete nothing")]
    pub dry_run: bool,
    #[arg(short, long, help = "Don't ask first. Needed in scripts and agents")]
    pub yes: bool,
}

pub fn run(args: &ClearArgs, context: &Context) -> CliResult<()> {
    let mut connection = context.connect()?;
    let count = connection.call::<ClearClips>(&params(args, true))?;
    if args.dry_run {
        return print_result(&count, context);
    }
    if count.deleted == 0 {
        context.output.note("There's nothing to delete.");
        return print_result(&count, context);
    }
    if !args.yes {
        let pinned = if args.include_pinned {
            "Pinned ones too."
        } else {
            "Pinned ones are kept."
        };
        let question = format!("Delete {} clips? {pinned}", count.deleted);
        ask_before(context.options, &question, "--yes")?;
    }
    let result = connection.call::<ClearClips>(&params(args, false))?;
    print_result(&result, context)
}

fn params(args: &ClearArgs, dry_run: bool) -> ClearClipsParams {
    ClearClipsParams {
        include_favorites: args.include_pinned,
        dry_run,
    }
}

fn print_result(result: &ClearClipsOutput, context: &Context) -> CliResult<()> {
    if context.output.is_json() {
        context.output.print_json("mexboard.clip.clear/v1", result);
    } else if result.dry_run {
        println!(
            "Would delete {} and keep {}.",
            clip_count(result.deleted),
            clip_count(result.kept)
        );
    } else {
        context.output.note(&format!(
            "Deleted {} and kept {}.",
            clip_count(result.deleted),
            clip_count(result.kept)
        ));
    }
    Ok(())
}
