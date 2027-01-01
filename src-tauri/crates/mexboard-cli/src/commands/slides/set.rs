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
    #[arg(help = "The drawing's name, with or without .excalidraw")]
    pub drawing: String,
    #[arg(help = "The slide: its number, its outline key, or its name")]
    pub slide: String,
    #[arg(long, help = "The slide's name in the slide rail")]
    pub name: Option<String>,
    #[arg(long, help = "Speaker notes, replacing the old ones")]
    pub notes: Option<String>,
    #[arg(long, value_parser = parse_transition, help = "cut, fade, fly, zoom or morph")]
    pub transition: Option<SlideTransition>,
    #[arg(
        long,
        value_name = "MILLISECONDS",
        help = "How long the transition takes, 0 to 5000"
    )]
    pub transition_ms: Option<u32>,
    #[arg(long, value_name = "EASING", value_parser = parse_transition_easing, help = "How the transition's speed changes: automatic, easeInOut, easeOut, easeIn or linear")]
    pub transition_easing: Option<TransitionEasing>,
    #[arg(long, help = "Skip the slide when presenting")]
    pub hide: bool,
    #[arg(long, help = "Show a hidden slide again")]
    pub show: bool,
    #[arg(long, help = "Move the slide to this place in the deck, from 1")]
    pub position: Option<u32>,
    #[arg(
        long,
        value_name = "REVISION",
        help = "Refuse the change if the drawing moved on from this revision"
    )]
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
