mod files_to_send;
mod pause;

use std::path::Path;

use tauri_plugin_cli::CliExt;
use url::Url;

use crate::clipboard::monitoring::{change_saving, SavingChange};

pub const DEEP_LINK_SCHEME: &str = "mexboard";

/// Runs what Mexboard was started with, or what a second `mexboard` passed
/// on. `cwd` is the folder that command ran in.
pub fn handle_cli_args<R: tauri::Runtime>(
    manager: &impl tauri::Manager<R>,
    args: Option<Vec<String>>,
    cwd: &Path,
) {
    if args.as_deref().is_some_and(contains_deep_link_arg) {
        // Deep links are handled by the deep-link plugin. Don't log the
        // arguments: the link carries the sign-in token.
        log::info!("Skipping CLI parsing for deep link args");
        return;
    }
    log::info!("CLI args: {args:?}");
    let is_first_launch = args.is_none();

    let arguments = match args {
        Some(args) => manager.cli().matches_from(args),
        None => manager.cli().matches(),
    };

    let matches = match arguments {
        Ok(matches) => matches,
        Err(error) => {
            log::error!("Failed to parse CLI matches: {error:?}");
            return;
        }
    };

    let Some(subcommand) = matches.subcommand.as_deref() else {
        return;
    };
    match subcommand.name.as_str() {
        "show" => {
            if let Some(window) = manager.get_webview_window("main") {
                window.show().ok();
                window.set_focus().ok();
            }
        }
        // `mexboard paste-next` is meant for a desktop keyboard shortcut. If
        // it started Mexboard, the history isn't loaded yet and nothing should
        // be pasted.
        "paste-next" if is_first_launch => {
            log::info!("Mexboard started by paste-next; pasting starts with the next press");
        }
        "paste-next" => crate::paste_sequence::press(manager.app_handle()),
        "pause" => change_saving(manager.app_handle(), pause::pause_change(subcommand)),
        "resume" => change_saving(manager.app_handle(), SavingChange::Resume),
        "skip-next" => change_saving(manager.app_handle(), SavingChange::SkipNextCopy),
        // The window waits for these files if it hasn't loaded yet.
        "send" => crate::file_transfers::request_send(
            manager.app_handle(),
            files_to_send::files_to_send(subcommand, cwd),
        ),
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
