//! Starting Mexboard in the background when a command needs it.

use std::process::{Command, Stdio};
use std::time::{Duration, Instant};

use mexboard_protocol::{ControlSocketAddress, ErrorCode};

use super::app_binary::{self, APP_PATH_OVERRIDE_ENV};
use super::transport::{self, Streams};
use crate::error::{CliError, CliResult};

const START_WAIT: Duration = Duration::from_secs(5);
const RETRY_EVERY: Duration = Duration::from_millis(100);

/// Starts the app, which opens to the tray with no window, and connects once
/// it's listening.
pub fn start_and_wait(address: &ControlSocketAddress, timeout: Duration) -> CliResult<Streams> {
    let app = app_binary::find();
    Command::new(&app)
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .spawn()
        .map_err(|error| {
            CliError::new(
                ErrorCode::AppNotRunning,
                format!(
                    "Mexboard isn't running, and mxb couldn't start {}: {error}",
                    app.display()
                ),
            )
            .with_hint(format!(
                "Start Mexboard yourself, or set {APP_PATH_OVERRIDE_ENV} to its path."
            ))
        })?;

    let started = Instant::now();
    while started.elapsed() < START_WAIT {
        std::thread::sleep(RETRY_EVERY);
        if let Ok(streams) = transport::connect(address, timeout) {
            return Ok(streams);
        }
    }
    Err(CliError::new(
        ErrorCode::AppStartFailed,
        format!(
            "Started Mexboard, but it didn't answer within {} seconds.",
            START_WAIT.as_secs()
        ),
    )
    .with_hint("Run `mxb doctor`, or open Mexboard yourself and try again."))
}
