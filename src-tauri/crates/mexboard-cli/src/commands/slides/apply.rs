use std::io::Read;
use std::path::PathBuf;

use clap::Args;
use mexboard_protocol::methods::deck_outline::DeckOutline;
use mexboard_protocol::methods::design_check::DesignProblem;
use mexboard_protocol::methods::drawing_changes::{
    AppliedOutline, ApplyOutline, ApplyOutlineParams, DrawingSave, SlideChange,
};
use mexboard_protocol::ErrorCode;

use crate::commands::drawing::DRAWING_TIMEOUT_SECONDS;
use crate::commands::Context;
use crate::error::{CliError, CliResult};
use crate::output::serde_name;

#[derive(Debug, Args)]
#[command(after_help = "The outline is JSON such as:\n  \
    {\"slides\": [{\"key\": \"intro\", \"title\": \"Q1 roadmap\"},\n  \
    {\"key\": \"goals\", \"title\": \"Sync ships first\", \"bullets\": [\"Phone\"]}]}\n\n\
    A deck can have a theme: sketch, clean, night or poster. A slide can also show\n\
    cards, a chart, one big number, two or three sides, steps, a labeled picture or\n\
    a diagram, or shapes, text and arrows that you place yourself.\n\
    `mxb agent design` says when to use which.\n\n\
    A slide, bullet or card can have an icon, such as lucide:zap or thesvg:github.\n\
    Find icons with `mxb icon find`, and Excalidraw libraries with `mxb library find`.\n\n\
    Applying again updates the slides with the same keys. Mexboard checks the design each\n\
    time and says what to fix. `mxb agent design` shows the rules.\n\
    Docs: https://mexboard.com/docs/drawing/deck-outline")]
pub struct ApplyArgs {
    #[arg(help = "The drawing's name. A new drawing is made if none has it")]
    pub drawing: String,
    #[arg(help = "The outline file, or - to read it from stdin")]
    pub outline: PathBuf,
    #[arg(
        long,
        value_name = "REVISION",
        help = "Refuse the change if the drawing moved on from this revision"
    )]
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
        for problem in &applied.design_problems {
            context.output.note(&problem_line(problem));
        }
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

fn problem_line(problem: &DesignProblem) -> String {
    let place = problem.slide_key.as_deref().unwrap_or("whole deck");
    format!(
        "Fix {place}: {} ({})",
        problem.advice,
        serde_name(&problem.rule)
    )
}

#[cfg(test)]
mod tests {
    use super::*;
    use mexboard_protocol::methods::design_check::DesignRule;

    #[test]
    fn says_which_slide_to_fix_or_that_it_is_about_the_deck() {
        let on_a_slide = DesignProblem {
            slide_key: Some("goals".to_string()),
            rule: DesignRule::MissingNotes,
            advice: "Add notes.".to_string(),
        };
        let on_the_deck = DesignProblem {
            slide_key: None,
            ..on_a_slide.clone()
        };
        assert_eq!(
            problem_line(&on_a_slide),
            "Fix goals: Add notes. (missingNotes)"
        );
        assert_eq!(
            problem_line(&on_the_deck),
            "Fix whole deck: Add notes. (missingNotes)"
        );
    }
}
