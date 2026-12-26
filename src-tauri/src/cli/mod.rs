#[cfg(target_os = "linux")]
pub mod activation_token;
mod files_to_send;
mod pause;
mod shortcut_args;

use std::path::Path;

use tauri::AppHandle;
use tauri_plugin_cli::CliExt;
use url::Url;

use crate::clipboard::monitoring::{change_saving, SavingChange};
use crate::shortcuts::{presses, GlobalShortcutAction};
use shortcut_args::{activation_token, counts_as_shortcut_press};

pub const DEEP_LINK_SCHEME: &str = "mexboard";

/// Runs what Mexboard was started with, or what a second `mexboard` passed
/// on. `cwd` is the folder that command ran in.
pub fn handle_cli_args(app: &AppHandle, args: Option<Vec<String>>, cwd: &Path) {
    if args.as_deref().is_some_and(contains_deep_link_arg) {
        // Deep links are handled by the deep-link plugin. Don't log the
        // arguments: the link carries the sign-in token.
        log::info!("Skipping CLI parsing for deep link args");
        return;
    }
    let is_first_launch = args.is_none();

    let arguments = match args {
        Some(args) => app.cli().matches_from(args),
        None => app.cli().matches(),
    };

    let matches = match arguments {
        Ok(matches) => matches,
        // The error's text repeats the arguments, which can name files.
        Err(tauri_plugin_cli::Error::ParseCli(error)) => {
            log::error!("Couldn't read the command: {:?}", error.kind());
            return;
        }
    };

    let Some(subcommand) = matches.subcommand.as_deref() else {
        return;
    };
    log::info!("Running `mexboard {}`", subcommand.name);
    let is_shortcut_press = counts_as_shortcut_press(subcommand, is_first_launch);
    match subcommand.name.as_str() {
        "show" => {
            crate::window::show_main(app, activation_token(subcommand));
            if is_shortcut_press {
                presses::record(app, GlobalShortcutAction::ToggleWindowVisibility);
            }
        }
        // `mexboard paste-next` is meant for a desktop keyboard shortcut. If
        // it started Mexboard, the history isn't loaded yet and nothing should
        // be pasted.
        "paste-next" => {
            if is_shortcut_press {
                presses::record(app, GlobalShortcutAction::PasteHistoryInOrder);
            }
            if is_first_launch {
                log::info!("Mexboard started by paste-next; pasting starts with the next press");
            } else {
                crate::paste_sequence::press(app);
            }
        }
        "pause" => change_saving(app, pause::pause_change(subcommand)),
        "resume" => change_saving(app, SavingChange::Resume),
        "skip-next" => change_saving(app, SavingChange::SkipNextCopy),
        // The window waits for these files if it hasn't loaded yet.
        "send" => {
            crate::file_transfers::request_send(app, files_to_send::files_to_send(subcommand, cwd))
        }
        _ => {}
    }
}

fn contains_deep_link_arg(args: &[String]) -> bool {
    args.iter().any(|arg| is_deep_link_arg(arg))
}

fn is_deep_link_arg(arg: &str) -> bool {
    matches!(Url::parse(arg), Ok(url) if url.scheme() == DEEP_LINK_SCHEME)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn detects_mexboard_deep_link_args() {
        let args = vec![
            "target/debug/mexboard".to_string(),
            "mexboard://api/auth/magic-link/verify?token=abc".to_string(),
        ];

        assert!(contains_deep_link_arg(&args));
    }

    #[test]
    fn does_not_treat_regular_cli_args_as_deep_links() {
        let args = vec![
            "target/debug/mexboard".to_string(),
            "show".to_string(),
            "--tab=clipboards".to_string(),
        ];

        assert!(!contains_deep_link_arg(&args));
    }
}
