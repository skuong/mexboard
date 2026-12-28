use clap::Args;
use mexboard_protocol::methods::drawing::{GetDrawing, GetDrawingParams};
use mexboard_protocol::methods::drawing_view::{DrawingView, SlideView};
use mexboard_protocol::methods::outline_icons::OutlineCard;

use super::DRAWING_TIMEOUT_SECONDS;
use crate::commands::Context;
use crate::error::CliResult;
use crate::output::serde_name;
use crate::output::table::Table;
use crate::output::Format;

#[derive(Debug, Args)]
pub struct ShowArgs {
    /// The drawing's name, with or without .excalidraw
    pub drawing: String,
    /// Also list every element with its place and size (with --json)
    #[arg(long)]
    pub elements: bool,
}

pub fn run(args: &ShowArgs, context: &Context) -> CliResult<()> {
    let params = GetDrawingParams {
        drawing: args.drawing.clone(),
        include_elements: args.elements,
    };
    let view = context
        .connect_with_timeout(DRAWING_TIMEOUT_SECONDS)?
        .call::<GetDrawing>(&params)?;
    if context.output.is_json() {
        context.output.print_json("mexboard.drawing.show/v1", &view);
        return Ok(());
    }
    print_slides(&view, context);
    Ok(())
}

fn print_slides(view: &DrawingView, context: &Context) {
    let mut table = Table::new(vec!["#", "KEY", "TRANSITION", "CLICKS", "HIDDEN", "NAME"]);
    for slide in &view.slides {
        table.add_row(vec![
            slide.number.to_string(),
            slide.key.clone().unwrap_or_default(),
            serde_name(&slide.transition),
            slide.clicks.to_string(),
            if slide.hidden { "yes" } else { "" }.to_string(),
            slide.name.clone(),
        ]);
    }
    table.print(context.output);
    let mut note = format!("{} · revision {}", view.drawing, view.revision);
    if view.open_in_window {
        note.push_str(" · open in the Draw window");
    }
    if view.slides.is_empty() {
        note.push_str(" · no slides yet");
    }
    context.output.note(&context.output.style.dim(&note));
    // A pipe gets only the table; people also see what each slide says.
    if context.output.format == Format::Human {
        for slide in &view.slides {
            print_text(slide, context);
        }
    }
}

fn print_text(slide: &SlideView, context: &Context) {
    // The title usually names the slide, so it's printed only when it doesn't.
    let title = slide.title.iter().filter(|title| **title != slide.name);
    let diagram = slide
        .diagram
        .as_ref()
        .map(|_| "[Mermaid diagram]".to_string());
    let icons = (!slide.icons.is_empty()).then(|| format!("[Icons: {}]", slide.icons.join(", ")));
    let lines: Vec<String> = title
        .chain(&slide.subtitle)
        .cloned()
        .chain(slide.bullets.iter().map(|bullet| format!("• {bullet}")))
        .chain(slide.cards.iter().map(card_line))
        .chain(diagram)
        .chain(icons)
        .chain(slide.other_text.iter().cloned())
        .collect();
    if lines.is_empty() {
        return;
    }
    context
        .output
        .note(&format!("\n{}. {}", slide.number, slide.name));
    for line in lines {
        context
            .output
            .note(&format!("   {}", line.replace('\n', " ")));
    }
}

fn card_line(card: &OutlineCard) -> String {
    match &card.text {
        Some(text) => format!("• {}: {text}", card.title),
        None => format!("• {}", card.title),
    }
}
