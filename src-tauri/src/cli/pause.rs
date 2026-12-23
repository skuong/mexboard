//! `mexboard pause [--minutes N]`, which a desktop keyboard shortcut can run.

use serde_json::Value;
use tauri_plugin_cli::SubcommandMatches;

use crate::clipboard::monitoring::SavingChange;

/// Matches the `pause` subcommand's argument in tauri.conf.json.
const MINUTES_ARGUMENT: &str = "minutes";

/// A pause for the minutes given, or until `mexboard resume` without them.
pub fn pause_change(pause: &SubcommandMatches) -> SavingChange {
    let minutes = pause
        .matches
        .args
        .get(MINUTES_ARGUMENT)
        .and_then(|argument| minutes_from(&argument.value));
    match minutes {
        Some(minutes) => SavingChange::PauseFor { minutes },
        None => SavingChange::PauseUntilResumed,
    }
}

fn minutes_from(value: &Value) -> Option<u32> {
    let minutes: u32 = value.as_str()?.trim().parse().ok()?;
    (minutes > 0).then_some(minutes)
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn reads_whole_minutes_and_ignores_anything_else() {
        assert_eq!(minutes_from(&json!("15")), Some(15));
        assert_eq!(minutes_from(&json!("0")), None);
        assert_eq!(minutes_from(&json!("soon")), None);
        assert_eq!(minutes_from(&Value::Null), None);
    }
}
