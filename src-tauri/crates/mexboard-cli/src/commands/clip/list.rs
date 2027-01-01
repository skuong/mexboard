use chrono::Utc;
use clap::Args;
use mexboard_protocol::methods::clip::{ClipPage, ListClips, ListClipsParams};

use super::summary::{kind_name, preview};
use crate::commands::Context;
use crate::error::CliResult;
use crate::output::table::Table;
use crate::output::{time, Format};

#[derive(Debug, Args)]
pub struct ListArgs {
    #[arg(short = 'n', long, default_value_t = 20, value_parser = clap::value_parser!(u8).range(1..=100), help = "How many clips to show, 1 to 100")]
    pub limit: u8,
    #[arg(
        long,
        default_value_t = 0,
        help = "Skip this many clips first, for the next page"
    )]
    pub offset: u32,
    #[arg(short, long, help = "Show only clips whose text contains every word")]
    pub search: Option<String>,
    #[arg(long, alias = "favorites", help = "Show only pinned clips")]
    pub pinned: bool,
}

pub fn run(args: &ListArgs, context: &Context) -> CliResult<()> {
    let params = ListClipsParams {
        limit: Some(args.limit),
        offset: args.offset,
        search: args.search.clone(),
        favorites_only: args.pinned,
    };
    let page = context.connect()?.call::<ListClips>(&params)?;
    if context.output.is_json() {
        context.output.print_json("mexboard.clip.list/v1", &page);
        return Ok(());
    }
    print_table(&page, context);
    print_page_note(&page, args, context);
    Ok(())
}

fn print_table(page: &ClipPage, context: &Context) {
    let is_human = context.output.format == Format::Human;
    let now = Utc::now();
    let mut table = Table::new(vec!["ID", "COPIED", "KIND", "PIN", "PREVIEW"]);
    for clip in &page.items {
        let copied = if is_human {
            time::relative(clip.created_at, now)
        } else {
            time::iso(clip.created_at)
        };
        let pin = if clip.is_favorite { "★" } else { "" };
        table.add_row(vec![
            clip.id.to_string(),
            copied,
            kind_name(clip.kind).to_string(),
            pin.to_string(),
            preview(clip),
        ]);
    }
    table.print(context.output);
}

fn print_page_note(page: &ClipPage, args: &ListArgs, context: &Context) {
    if page.items.is_empty() {
        context.output.note("No clips match.");
        return;
    }
    let first = args.offset + 1;
    let last = args.offset + page.items.len() as u32;
    let mut note = format!("Showing {first} to {last} of {}.", page.total);
    if let Some(next_offset) = page.next_offset {
        note.push_str(&format!(" Next page: mxb clip list --offset {next_offset}"));
    }
    context.output.note(&context.output.style.dim(&note));
}
