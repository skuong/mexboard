use clap::Args;
use mexboard_protocol::methods::library::{AddLibrary, AddLibraryParams, AddedLibrary};

use super::list::print_items;
use crate::commands::drawing::DRAWING_TIMEOUT_SECONDS;
use crate::commands::Context;
use crate::error::CliResult;

#[derive(Debug, Args)]
#[command(
    after_help = "Example:\n  mxb library add youritjang/software-architecture.excalidrawlib"
)]
pub struct AddArgs {
    #[arg(help = "A library's source from `mxb library find`, or its exact name")]
    pub library: String,
}

pub fn run(args: &AddArgs, context: &Context) -> CliResult<()> {
    let params = AddLibraryParams {
        library: args.library.clone(),
    };
    let added = context
        .connect_with_timeout(DRAWING_TIMEOUT_SECONDS)?
        .call::<AddLibrary>(&params)?;
    if context.output.is_json() {
        context.output.print_json("mexboard.library.add/v1", &added);
        return Ok(());
    }
    print_items(&added.added_items, context);
    context.output.note(&summary(&added));
    Ok(())
}

fn summary(added: &AddedLibrary) -> String {
    let items = if added.added == 1 { "item" } else { "items" };
    let mut text = format!("Added {} {items} from {}.", added.added, added.name);
    if added.added as usize > added.added_items.len() {
        text.push_str(" See the rest with `mxb library list`.");
    }
    if added.already_there > 0 {
        text.push_str(&format!(
            " Your library already had {}.",
            added.already_there
        ));
    }
    text
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn says_what_a_library_added_and_what_was_there() {
        let added = AddedLibrary {
            name: "Stick Figures".to_string(),
            source: "youritjang/stick-figures.excalidrawlib".to_string(),
            added: 0,
            added_items: Vec::new(),
            already_there: 9,
        };
        assert_eq!(
            summary(&added),
            "Added 0 items from Stick Figures. Your library already had 9."
        );
    }
}
