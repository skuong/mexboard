//! `mxb icon`: names of Lucide icons, logos and library items for slides.

use clap::{Args, Subcommand};
use mexboard_protocol::methods::icons::{FindIcons, FindIconsParams, FoundIcons};

use super::drawing::DRAWING_TIMEOUT_SECONDS;
use super::Context;
use crate::error::CliResult;
use crate::output::table::Table;

#[derive(Debug, Subcommand)]
pub enum IconCommand {
    /// Find Lucide icons, theSVG logos and library items to use on slides
    Find(FindArgs),
}

#[derive(Debug, Args)]
#[command(after_help = "Examples:\n  mxb icon find speed security github\n  \
    mxb icon find \"open source\" --limit 10\n\n\
    Use a name in a deck outline, such as \"icon\": \"lucide:gauge\".")]
pub struct FindArgs {
    /// One or two words for each icon; quote words that belong together
    #[arg(required = true, value_name = "QUERY")]
    pub queries: Vec<String>,
    /// The most icons, logos and library items for each query, 1 to 20
    #[arg(short = 'n', long, default_value_t = 5, value_parser = clap::value_parser!(u32).range(1..=20))]
    pub limit: u32,
}

pub fn run(command: IconCommand, context: &Context) -> CliResult<()> {
    let IconCommand::Find(args) = command;
    let params = FindIconsParams {
        queries: args.queries,
        limit: Some(args.limit),
    };
    let found = context
        .connect_with_timeout(DRAWING_TIMEOUT_SECONDS)?
        .call::<FindIcons>(&params)?;
    if context.output.is_json() {
        context.output.print_json("mexboard.icon.find/v1", &found);
    } else {
        print_matches(&found, context);
    }
    Ok(())
}

fn print_matches(found: &FoundIcons, context: &Context) {
    let mut table = Table::new(vec!["QUERY", "ICON", "ABOUT"]);
    for matches in &found.results {
        let mut add = |icon: &str, about: String| {
            table.add_row(vec![matches.query.clone(), icon.to_string(), about]);
        };
        for icon in &matches.lucide {
            add(icon, String::new());
        }
        for logo in &matches.logos {
            let license = logo.license.as_deref().unwrap_or("no license recorded");
            add(&logo.icon, format!("{}, {license}", logo.title));
        }
        for item in &matches.library_items {
            add(item, "in your library".to_string());
        }
    }
    table.print(context.output);
    for matches in &found.results {
        if !matches.hidden_logos.is_empty() {
            context.output.note(&format!(
                "Hidden for \"{}\", because of brand-only or unclear license terms: {}. \
                 Show them in Mexboard's Icons tab, under theSVG > Licenses.",
                matches.query,
                matches.hidden_logos.join(", ")
            ));
        }
    }
    if let Some(problem) = &found.logos_problem {
        context.output.note(problem);
    }
}
