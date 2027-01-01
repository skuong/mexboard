use rmcp::model::{GetPromptResult, JsonObject, Prompt, PromptArgument, PromptMessage, Role};

const TROUBLESHOOT: &str = "troubleshoot_mexboard";
const MAKE_PRESENTATION: &str = "make_presentation";

pub fn list() -> Vec<Prompt> {
    vec![
        Prompt::new(
            TROUBLESHOOT,
            Some("Find out why Mexboard isn't working and how to fix it"),
            None,
        ),
        Prompt::new(
            MAKE_PRESENTATION,
            Some("Make slides in Mexboard's Draw window from a topic or notes"),
            Some(vec![
                PromptArgument::new("topic")
                    .with_description("What the talk is about, or the notes to turn into slides")
                    .with_required(true),
                PromptArgument::new("drawing")
                    .with_description("The drawing's name. Default: a name from the topic"),
            ]),
        ),
    ]
}

pub fn get(name: &str, arguments: Option<&JsonObject>) -> Option<GetPromptResult> {
    let text = match name {
        TROUBLESHOOT => TROUBLESHOOT_STEPS.to_string(),
        MAKE_PRESENTATION => presentation_steps(
            argument(arguments, "topic").unwrap_or("a topic I'll tell you"),
            argument(arguments, "drawing"),
        ),
        _ => return None,
    };
    Some(GetPromptResult::new(vec![PromptMessage::new_text(
        Role::User,
        text,
    )]))
}

const TROUBLESHOOT_STEPS: &str = "Something in Mexboard isn't working. Call get_status, then \
    run_doctor. For every check that isn't pass, tell me in plain words what's wrong and the \
    fix it gives. Change a setting only after I say yes.";

fn presentation_steps(topic: &str, drawing: Option<&str>) -> String {
    let drawing = drawing.map_or("a short name that fits the topic".to_string(), |name| {
        format!("\"{name}\"")
    });
    format!(
        "Make a slide deck in Mexboard about: {topic}\n\n\
         1. Call get_slide_guide and follow it, my own rules first. Read \
         mexboard://docs/deck-outline for the format.\n\
         2. Plan 5 to 10 slides: a title slide, then one idea per slide with a title that \
         says it, a chart, steps, a picture with labels, a diagram or your own shapes where \
         it explains better than words, and speaker notes for each slide. Pick one theme that fits \
         the room.\n\
         3. Check every fact at its source and put the source in the notes.\n\
         4. Call find_icons once for the icons that would help, and leave out any that \
         nothing in the answer fits.\n\
         5. Call apply_deck_outline with the drawing named {drawing}. Fix what \
         designProblems lists and apply the outline again.\n\
         6. Call render_drawing for each slide and look at it. Fix crowded or unclear \
         slides the same way.\n\
         7. Tell me the drawing's name, what's on each slide and any design problem you \
         left. Open or present it only when I ask."
    )
}

fn argument<'a>(arguments: Option<&'a JsonObject>, name: &str) -> Option<&'a str> {
    arguments?
        .get(name)?
        .as_str()
        .map(str::trim)
        .filter(|value| !value.is_empty())
}
