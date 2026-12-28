use std::io::Read;
use std::path::PathBuf;

use clap::Args;
use mexboard_protocol::methods::deck_outline::DeckOutline;
use mexboard_protocol::methods::drawing_changes::{
    AppliedOutline, ApplyOutline, ApplyOutlineParams, DrawingSave, SlideChange,
};
use mexboard_protocol::ErrorCode;

use crate::commands::drawing::DRAWING_TIMEOUT_SECONDS;
use crate::commands::Context;
use crate::error::{CliError, CliResult};

#[derive(Debug, Args)]
#[command(after_help = "The outline is JSON such as:\n  \
    {\"slides\": [{\"key\": \"intro\", \"title\": \"Q1 roadmap\"},\n  \
    {\"key\": \"goals\", \"title\": \"Goals\", \"bullets\": [\"Ship sync\"]}]}\n\n\
    A slide, bullet or card can have an icon, such as lucide:zap or thesvg:github.\n\
    Find icons with `mxb icon find`, and Excalidraw libraries with `mxb library find`.\n\n\
    Applying again updates the slides with the same keys.\n\
    Docs: https://mexboard.com/docs/drawing/deck-outline")]
pub struct ApplyArgs {
    /// The drawing's name. A new drawing is made if none has it
    pub drawing: String,
    /// The outline file, or - to read it from stdin
    pub outline: PathBuf,
    /// Refuse the change if the drawing moved on from this revision
    #[arg(long, value_name = "REVISION")]
    pub if_revision: Option<String>,
}

pub fn run(args: &ApplyArgs, context: &Context) -> CliResult<()> {
    let params = ApplyOutlineParams {
        drawing: args.drawing.clone(),
        outline: read_outline(&args.outline)?,
        if_revision: args.if_revision.clone(),
    };
    let applied = context
        .connect_with_timeout(DRAWING_TIMEOUT_SECONDS)?
        .call::<ApplyOutline>(&params)?;
    if context.output.is_json() {
        context
            .output
            .print_json("mexboard.slides.apply/v1", &applied);
    } else {
        context.output.note(&summary(&applied));
    }
    Ok(())
}

fn read_outline(path: &PathBuf) -> CliResult<DeckOutline> {
    let mut text = String::new();
    let read = if path.as_os_str() == "-" {
        std::io::stdin().read_to_string(&mut text).map(|_| ())
    } else {
        std::fs::read_to_string(path).map(|content| text = content)
    };
    read.map_err(|error| CliError::internal(format!("Couldn't read {}: {error}", path.display())))?;
    serde_json::from_str(&text).map_err(|error| {
        CliError::new(
            ErrorCode::InvalidRequest,
            format!("The outline isn't valid: {error}"),
        )
        .with_hint("`mxb agent outline` shows the format.")
    })
}

/// Such as "Roadmap.excalidraw: 2 slides made, 1 updated, 0 unchanged."
fn summary(applied: &AppliedOutline) -> String {
    let count = |change| {
        applied
            .slides
            .iter()
            .filter(|slide| slide.change == change)
            .count()
    };
    let mut text = format!(
        "{}: {} slides made, {} updated, {} unchanged.",
        applied.drawing,
        count(SlideChange::Created),
        count(SlideChange::Updated),
        count(SlideChange::Unchanged),
    );
    if applied.saved == DrawingSave::UnsavedInOpenWindow {
        text.push_str(" It's open with unsaved changes, so save it in the Draw window.");
    }
    text
}
