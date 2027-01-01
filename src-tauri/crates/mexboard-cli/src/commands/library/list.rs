use clap::Args;
use mexboard_protocol::methods::library_items::{
    LibraryItemView, ListLibraryItems, ListLibraryItemsParams,
};

use crate::commands::drawing::DRAWING_TIMEOUT_SECONDS;
use crate::commands::Context;
use crate::error::CliResult;
use crate::output::table::Table;

#[derive(Debug, Args)]
pub struct ListArgs {
    /// Show only items whose name or text has these words
    #[arg(short, long)]
    pub search: Option<String>,
    /// How many items to show, 1 to 200
    #[arg(short = 'n', long, default_value_t = 50, value_parser = clap::value_parser!(u32).range(1..=200))]
    pub limit: u32,
    /// Skip this many items first, for the next page
    #[arg(long, default_value_t = 0)]
    pub offset: u32,
}

pub fn run(args: &ListArgs, context: &Context) -> CliResult<()> {
    let params = ListLibraryItemsParams {
        search: args.search.clone(),
        limit: Some(args.limit),
        offset: Some(args.offset),
    };
    let list = context
        .connect_with_timeout(DRAWING_TIMEOUT_SECONDS)?
        .call::<ListLibraryItems>(&params)?;
    if context.output.is_json() {
        context.output.print_json("mexboard.library.list/v1", &list);
        return Ok(());
    }
    if list.items.is_empty() {
        context
            .output
            .note("No library items here. Find some with `mxb library find`.");
        return Ok(());
    }
    print_items(&list.items, context);
    let last = args.offset + list.items.len() as u32;
    context.output.note(&format!(
        "Showing {} to {last} of {}.",
        args.offset + 1,
        list.total
    ));
    Ok(())
}

pub fn print_items(items: &[LibraryItemView], context: &Context) {
    if items.is_empty() {
        return;
    }
    let mut table = Table::new(vec!["ICON", "SIZE", "TEXT"]);
    for item in items {
        table.add_row(vec![
            item.icon.clone(),
            format!("{} x {}", item.width, item.height),
            item.text.clone().unwrap_or_default(),
        ]);
    }
    table.print(context.output);
}
