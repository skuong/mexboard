use chrono::{DateTime, Utc};
use mexboard_protocol::methods::drawing::{DrawingList, ListDrawings};
use mexboard_protocol::methods::Empty;

use crate::commands::Context;
use crate::error::CliResult;
use crate::output::table::Table;
use crate::output::{time, Format};

pub fn run(context: &Context) -> CliResult<()> {
    let list = context.connect()?.call::<ListDrawings>(&Empty::default())?;
    if context.output.is_json() {
        context.output.print_json("mexboard.drawing.list/v1", &list);
        return Ok(());
    }
    if list.drawings.is_empty() {
        context
            .output
            .note("No drawings yet. Make one with `mxb slides apply`.");
        return Ok(());
    }
    print_table(&list, context);
    Ok(())
}

fn print_table(list: &DrawingList, context: &Context) {
    let now = Utc::now();
    let mut table = Table::new(vec!["CHANGED", "SLIDES", "NAME"]);
    for drawing in &list.drawings {
        let changed = match DateTime::parse_from_rfc3339(&drawing.modified_at) {
            Ok(date) if context.output.format == Format::Human => {
                time::relative(date.timestamp_millis(), now)
            }
            _ => drawing.modified_at.clone(),
        };
        table.add_row(vec![
            changed,
            drawing.slide_count.to_string(),
            drawing.name.clone(),
        ]);
    }
    table.print(context.output);
}
