//! The arguments a desktop shortcut adds to `mexboard show` and
//! `mexboard paste-next`. They match the subcommands' args in tauri.conf.json.

use serde_json::Value;
use tauri_plugin_cli::SubcommandMatches;

const FROM_SHORTCUT: &str = "from-shortcut";
const ACTIVATION_TOKEN: &str = "activation-token";

/// Whether the command counts as a press of the desktop's shortcut. Only a
/// desktop shortcut runs `show` or `paste-next` while Mexboard is open, and
/// shortcuts set up from Mexboard's older instructions don't pass
/// `--from-shortcut`, so a command that reached the running app counts too.
pub fn counts_as_shortcut_press(subcommand: &SubcommandMatches, is_first_launch: bool) -> bool {
    is_from_shortcut(subcommand) || !is_first_launch
}

/// Whether a desktop shortcut ran the command.
fn is_from_shortcut(subcommand: &SubcommandMatches) -> bool {
    subcommand
        .matches
        .args
        .get(FROM_SHORTCUT)
        .is_some_and(|argument| argument.value == Value::Bool(true))
}

/// The desktop's token that lets Mexboard's window take focus on Wayland.
pub fn activation_token(subcommand: &SubcommandMatches) -> Option<&str> {
    let argument = subcommand.matches.args.get(ACTIVATION_TOKEN)?;
    argument.value.as_str().filter(|token| !token.is_empty())
}

#[cfg(test)]
mod tests {
    use super::*;
    use tauri_plugin_cli::ArgData;

    fn show_with(name: &str, value: Value) -> SubcommandMatches {
        let mut argument = ArgData::default();
        argument.value = value;
        let mut show = SubcommandMatches::default();
        show.matches.args.insert(name.to_string(), argument);
        show
    }

    #[test]
    fn reads_the_from_shortcut_flag() {
        assert!(is_from_shortcut(&show_with(
            FROM_SHORTCUT,
            Value::Bool(true)
        )));
        assert!(!is_from_shortcut(&show_with(
            FROM_SHORTCUT,
            Value::Bool(false)
        )));
        assert!(!is_from_shortcut(&SubcommandMatches::default()));
    }

    #[test]
    fn counts_a_shortcut_made_before_the_flag_once_mexboard_is_open() {
        let bare_show = SubcommandMatches::default();
        assert!(counts_as_shortcut_press(&bare_show, false));
        assert!(!counts_as_shortcut_press(&bare_show, true));
        let flagged_show = show_with(FROM_SHORTCUT, Value::Bool(true));
        assert!(counts_as_shortcut_press(&flagged_show, true));
    }

    #[test]
    fn ignores_an_empty_activation_token() {
        let token = Value::String("abc".into());
        assert_eq!(
            activation_token(&show_with(ACTIVATION_TOKEN, token)),
            Some("abc")
        );
        let empty = Value::String(String::new());
        assert_eq!(activation_token(&show_with(ACTIVATION_TOKEN, empty)), None);
    }
}
