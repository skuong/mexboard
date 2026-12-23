//! On Wayland a window takes focus only with the activation token of the key
//! press that asked for it. Desktops hand a shortcut's command that token as
//! `XDG_ACTIVATION_TOKEN`, but a second `mexboard` passes only its arguments
//! on to the running one. So `mexboard show` starts itself again with the
//! token as an argument before it does anything else.

use std::ffi::OsString;
use std::os::unix::process::CommandExt;
use std::process::Command;

const TOKEN_VARIABLE: &str = "XDG_ACTIVATION_TOKEN";
const TOKEN_ARGUMENT: &str = "--activation-token";

/// Returns only if there was nothing to pass on or starting again failed.
pub fn pass_on_as_argument() {
    let Some(token) = std::env::var_os(TOKEN_VARIABLE).filter(|token| !token.is_empty()) else {
        return;
    };
    let arguments: Vec<OsString> = std::env::args_os().skip(1).collect();
    if !needs_token(&arguments) {
        return;
    }
    let Ok(program) = std::env::current_exe() else {
        return;
    };
    let mut token_argument = OsString::from(format!("{TOKEN_ARGUMENT}="));
    token_argument.push(&token);
    let error = Command::new(program)
        .args(&arguments)
        .arg(token_argument)
        .env_remove(TOKEN_VARIABLE)
        .exec();
    eprintln!("Couldn't pass the activation token on: {error}");
}

/// Only `show` opens a window, and the token goes on once.
fn needs_token(arguments: &[OsString]) -> bool {
    let is_show = arguments.first().is_some_and(|first| first == "show");
    let has_token = arguments
        .iter()
        .any(|argument| argument.to_string_lossy().starts_with(TOKEN_ARGUMENT));
    is_show && !has_token
}

#[cfg(test)]
mod tests {
    use super::needs_token;
    use std::ffi::OsString;

    fn arguments(words: &[&str]) -> Vec<OsString> {
        words.iter().map(OsString::from).collect()
    }

    #[test]
    fn passes_the_token_on_for_show_only() {
        assert!(needs_token(&arguments(&["show", "--from-shortcut"])));
        assert!(!needs_token(&arguments(&["paste-next"])));
        assert!(!needs_token(&arguments(&[])));
    }

    #[test]
    fn passes_the_token_on_once() {
        assert!(!needs_token(&arguments(&[
            "show",
            "--activation-token=abc"
        ])));
    }
}
