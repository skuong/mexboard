//! Starting Mexboard in the background when a command needs it.

use std::path::PathBuf;
use std::process::{Command, Stdio};
use std::time::{Duration, Instant};

use mexboard_protocol::{ControlSocketAddress, ErrorCode};

use super::transport::{self, Streams};
use crate::error::{CliError, CliResult};

/// Overrides which app binary mxb starts.
const APP_PATH_ENV: &str = "MEXBOARD_APP";
const START_WAIT: Duration = Duration::from_secs(5);
const RETRY_EVERY: Duration = Duration::from_millis(100);

/// Starts the app, which opens to the tray with no window, and connects once
/// it's listening.
pub fn start_and_wait(address: &ControlSocketAddress, timeout: Duration) -> CliResult<Streams> {
    let app = app_binary();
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
                "Start Mexboard yourself, or set {APP_PATH_ENV} to its path."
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

/// The app installed next to mxb, or `mexboard` from the PATH.
fn app_binary() -> PathBuf {
    if let Some(path) = std::env::var_os(APP_PATH_ENV).filter(|path| !path.is_empty()) {
        return PathBuf::from(path);
    }
    let file_name = if cfg!(windows) {
        "mexboard.exe"
    } else {
        "mexboard"
    };
    std::env::current_exe()
        .ok()
        .and_then(|mxb| mxb.parent().map(|folder| folder.join(file_name)))
        .filter(|sibling| sibling.is_file())
        .unwrap_or_else(|| PathBuf::from(file_name))
}
