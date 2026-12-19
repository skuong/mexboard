use rmcp::model::{GetPromptResult, Prompt, PromptMessage, Role};

const TROUBLESHOOT: &str = "troubleshoot_mexboard";

pub fn list() -> Vec<Prompt> {
    vec![Prompt::new(
        TROUBLESHOOT,
        Some("Find out why Mexboard isn't working and how to fix it"),
        None,
    )]
}

pub fn get(name: &str) -> Option<GetPromptResult> {
    (name == TROUBLESHOOT).then(|| {
        GetPromptResult::new(vec![PromptMessage::new_text(
            Role::User,
            "Something in Mexboard isn't working. Call get_status, then run_doctor. \
             For every check that isn't pass, tell me in plain words what's wrong and \
             the fix it gives. Change a setting only after I say yes.",
        )])
    })
}
