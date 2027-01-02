use mexboard_protocol::control_socket_address;
use mexboard_protocol::methods::doctor::{Check, CheckStatus, DoctorReport};

use crate::error::CliError;

pub fn not_running_report(error: &CliError) -> DoctorReport {
    let address = control_socket_address();
    let running = Check::new(
        "app.running",
        "App is running",
        CheckStatus::Fail,
        format!("Nothing answered at {address}."),
    )
    .with_fix(fix_from(error, "Start Mexboard."));
    DoctorReport {
        checks: vec![
            running,
            skipped_app_checks("They run once Mexboard is running."),
        ],
    }
}

pub fn turned_off_report(error: &CliError) -> DoctorReport {
    let allowed = Check::new(
        "mxb.allowed",
        "mxb is allowed",
        CheckStatus::Fail,
        "It's turned off.",
    )
    .with_fix(fix_from(error, "Allow mxb in Mexboard's Settings."));
    DoctorReport {
        checks: vec![allowed, skipped_app_checks("They run once mxb is allowed.")],
    }
}

fn skipped_app_checks(reason: &str) -> Check {
    Check::new(
        "app.checks",
        "The app's own checks",
        CheckStatus::Skip,
        reason,
    )
}

fn fix_from(error: &CliError, otherwise: &str) -> String {
    error.hint.clone().unwrap_or_else(|| otherwise.to_string())
}
