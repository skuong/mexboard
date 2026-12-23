//! Edits COSMIC Files' list of context actions, a RON list that people also
//! write by hand. Mexboard's action sits between two marker comments, so it
//! can be updated or taken out without touching the rest of the list.

use std::fmt;

const START_MARKER: &str =
    "// Mexboard: Send to device. Turn it off in Mexboard's Settings > Cloud > Files.";
const END_MARKER: &str = "// End of Mexboard: Send to device";

/// Starts the first marker line, whatever its later wording says.
const START_MARKER_PREFIX: &str = "// Mexboard: Send to device";

#[derive(Debug, PartialEq, Eq)]
pub enum ActionsListError {
    /// The file holds something other than a RON list, so it's left alone.
    NotAList,
    /// Mexboard's start marker has no end marker after it, so it's unclear
    /// which lines are Mexboard's.
    UnfinishedSendAction,
}

impl fmt::Display for ActionsListError {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        formatter.write_str(match self {
            Self::NotAList => "COSMIC Files' context actions aren't a list Mexboard can read",
            Self::UnfinishedSendAction => {
                "Mexboard's action in COSMIC Files' context actions is missing its end marker"
            }
        })
    }
}

/// The list with Mexboard's action first, which runs `command`.
pub fn with_send_action(list: &str, command: &str) -> Result<String, ActionsListError> {
    let others = without_send_action(list)?;
    let action = send_action(command);
    if others.trim().is_empty() {
        return Ok(format!("[\n{action}]\n"));
    }
    if !is_list(&others) {
        return Err(ActionsListError::NotAList);
    }
    let bracket = opening_bracket(&others).ok_or(ActionsListError::NotAList)?;
    let (before, after) = others.split_at(bracket + 1);
    let after = after.strip_prefix('\n').unwrap_or(after);
    let updated = format!("{before}\n{action}{after}");
    if is_list(&updated) {
        Ok(updated)
    } else {
        Err(ActionsListError::NotAList)
    }
}

/// The list without Mexboard's action. Every other line stays as it was.
pub fn without_send_action(list: &str) -> Result<String, ActionsListError> {
    let mut kept = String::with_capacity(list.len());
    let mut is_in_send_action = false;
    for line in list.split_inclusive('\n') {
        let trimmed = line.trim();
        if is_in_send_action {
            is_in_send_action = trimmed != END_MARKER;
        } else if trimmed.starts_with(START_MARKER_PREFIX) {
            is_in_send_action = true;
        } else {
            kept.push_str(line);
        }
    }
    if is_in_send_action {
        return Err(ActionsListError::UnfinishedSendAction);
    }
    Ok(kept)
}

/// One action in COSMIC Files' format (`ContextActionPreset` in cosmic-files).
fn send_action(command: &str) -> String {
    let step = ron::to_string(command).expect("a string always converts to RON");
    format!(
        "    {START_MARKER}\n    (\n        name: \"Send to device\",\n        confirm: false,\n        \
         selection: Files,\n        steps: [{step}],\n    ),\n    {END_MARKER}\n"
    )
}

fn is_list(text: &str) -> bool {
    ron::from_str::<Vec<ron::Value>>(text).is_ok()
}

/// Where the list's `[` is, after any comments in front of it.
fn opening_bracket(text: &str) -> Option<usize> {
    let mut rest = text;
    loop {
        let trimmed = rest.trim_start();
        if let Some(comment) = trimmed.strip_prefix("//") {
            rest = comment.split_once('\n').map_or("", |(_, after)| after);
        } else if let Some(comment) = trimmed.strip_prefix("/*") {
            rest = comment.split_once("*/")?.1;
        } else {
            return trimmed.starts_with('[').then(|| text.len() - trimmed.len());
        }
    }
}

#[cfg(test)]
#[path = "cosmic_actions_list_tests.rs"]
mod tests;
