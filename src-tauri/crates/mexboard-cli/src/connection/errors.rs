//! What mxb says when the connection to the app fails.

use mexboard_protocol::ErrorCode;

use crate::error::CliError;

pub(super) fn not_running_error(no_start: bool) -> CliError {
    let error = CliError::new(ErrorCode::AppNotRunning, "Mexboard isn't running.");
    if no_start {
        error.with_hint("Start Mexboard, or leave out --no-start so mxb starts it.")
    } else {
        error.with_hint("Start Mexboard, then try again.")
    }
}

pub(super) fn lost_connection(error: std::io::Error) -> CliError {
    CliError::new(
        ErrorCode::AppNotRunning,
        format!("Lost the connection to Mexboard: {error}"),
    )
    .with_hint("Check that Mexboard is still running, then try again.")
}

pub(super) fn is_timeout(error: &std::io::Error) -> bool {
    matches!(
        error.kind(),
        std::io::ErrorKind::WouldBlock | std::io::ErrorKind::TimedOut
    )
}

pub(super) fn no_answer_in_time() -> CliError {
    CliError::new(ErrorCode::Timeout, "Mexboard didn't answer in time.")
        .with_hint("Try again, or give it longer with --timeout.")
}
