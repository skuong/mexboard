use clap::{ArgGroup, Args};
use mexboard_protocol::methods::drawing_changes::{SlideChanges, UpdateSlide, UpdateSlideParams};
use mexboard_protocol::methods::slide_transition::{SlideTransition, TransitionEasing};
use serde_json::Value;

use crate::commands::drawing::DRAWING_TIMEOUT_SECONDS;
use crate::commands::Context;
use crate::error::CliResult;

#[derive(Debug, Args)]
#[command(group(ArgGroup::new("visibility").args(["hide", "show"])))]
#[command(
    after_help = "Examples:\n  mxb slides set Roadmap 2 --notes \"Pause for questions\"\n  \
    mxb slides set Roadmap goals --position 1 --transition morph"
)]
pub struct SetArgs {
    /// The drawing's name, with or without .excalidraw
    pub drawing: String,
    /// The slide: its number, its outline key, or its name
    pub slide: String,
    /// The slide's name in the slide rail
    #[arg(long)]
    pub name: Option<String>,
    /// Speaker notes, replacing the old ones
    #[arg(long)]
    pub notes: Option<String>,
    /// cut, fade, fly, zoom or morph
    #[arg(long, value_parser = parse_transition)]
    pub transition: Option<SlideTransition>,
    /// How long the transition takes, 0 to 5000
    #[arg(long, value_name = "MILLISECONDS")]
    pub transition_ms: Option<u32>,
    /// How the transition's speed changes: automatic, easeInOut, easeOut, easeIn or linear
    #[arg(long, value_name = "EASING", value_parser = parse_transition_easing)]
    pub transition_easing: Option<TransitionEasing>,
    /// Skip the slide when presenting
    #[arg(long)]
    pub hide: bool,
    /// Show a hidden slide again
    #[arg(long)]
    pub show: bool,
    /// Move the slide to this place in the deck, from 1
    #[arg(long)]
    pub position: Option<u32>,
    /// Refuse the change if the drawing moved on from this revision
    #[arg(long, value_name = "REVISION")]
    pub if_revision: Option<String>,
}

pub fn run(args: &SetArgs, context: &Context) -> CliResult<()> {
    let changes = SlideChanges {
        name: args.name.clone(),
        notes: args.notes.clone(),
        transition: args.transition,
        transition_ms: args.transition_ms,
        transition_easing: args.transition_easing,
        hidden: (args.hide || args.show).then_some(args.hide),
        position: args.position,
    };
    let params = UpdateSlideParams {
        drawing: args.drawing.clone(),
        slide: args.slide.clone(),
        changes,
        if_revision: args.if_revision.clone(),
    };
    let updated = context
        .connect_with_timeout(DRAWING_TIMEOUT_SECONDS)?
        .call::<UpdateSlide>(&params)?;
    if context.output.is_json() {
        context
            .output
            .print_json("mexboard.slides.set/v1", &updated);
    } else {
        let slide = &updated.slide;
        context
            .output
            .note(&format!("Changed slide {}, {}.", slide.number, slide.name));
    }
    Ok(())
}

fn parse_transition(text: &str) -> Result<SlideTransition, String> {
    serde_json::from_value(Value::String(text.to_string()))
        .map_err(|_| "use cut, fade, fly, zoom or morph".to_string())
}

fn parse_transition_easing(text: &str) -> Result<TransitionEasing, String> {
    serde_json::from_value(Value::String(text.to_string()))
        .map_err(|_| "use automatic, easeInOut, easeOut, easeIn or linear".to_string())
}
