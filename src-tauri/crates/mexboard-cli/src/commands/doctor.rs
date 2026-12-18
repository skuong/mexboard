//! `mxb doctor`: every check the app can run, or the few mxb can run alone
//! when the app isn't running.

use mexboard_protocol::methods::doctor::{Check, CheckStatus, DoctorReport, RunDoctor};
use mexboard_protocol::methods::Empty;
use mexboard_protocol::{control_socket_address, ErrorCode};

use super::Context;
use crate::error::{CliError, CliResult};

pub fn run(context: &Context) -> CliResult<u8> {
    let report = match context.connect_if_running() {
        Ok(mut connection) => {
            let mut report = connection.call::<RunDoctor>(&Empty::default())?;
            let detail = format!("Mexboard {} answered.", connection.app_version);
            report.checks.insert(
                0,
                Check::new("app.running", "App is running", CheckStatus::Pass, detail),
            );
            report
        }
        Err(error) if error.code == ErrorCode::AppNotRunning => offline_report(&error),
        Err(error) => return Err(error),
    };
    if context.output.is_json() {
        context.output.print_json("mexboard.doctor/v1", &report);
    } else {
        print_report(&report, context);
    }
    let any_failed = report
        .checks
        .iter()
        .any(|check| check.status == CheckStatus::Fail);
    Ok(u8::from(any_failed))
}

fn offline_report(error: &CliError) -> DoctorReport {
    let address = control_socket_address();
    let running = Check::new(
        "app.running",
        "App is running",
        CheckStatus::Fail,
        format!("Nothing answered at {address}."),
    )
    .with_fix(
        error
            .hint
            .clone()
            .unwrap_or_else(|| "Start Mexboard.".to_string()),
    );
    let rest = Check::new(
        "app.checks",
        "The app's own checks",
        CheckStatus::Skip,
        "They run once Mexboard is running.",
    );
    DoctorReport {
        checks: vec![running, rest],
    }
}

fn print_report(report: &DoctorReport, context: &Context) {
    let style = &context.output.style;
    for check in &report.checks {
        let mark = match check.status {
            CheckStatus::Pass => style.green("✓"),
            CheckStatus::Warn => style.yellow("!"),
            CheckStatus::Fail => style.red("✗"),
            CheckStatus::Skip => style.dim("-"),
        };
        println!("{mark} {}: {}", style.bold(&check.title), check.detail);
        if let Some(fix) = &check.fix {
            if check.status != CheckStatus::Pass {
                println!("  {} {fix}", style.dim("Fix:"));
            }
        }
    }
    let count = |status: CheckStatus| {
        report
            .checks
            .iter()
            .filter(|check| check.status == status)
            .count()
    };
    let note = match (count(CheckStatus::Fail), count(CheckStatus::Warn)) {
        (0, 0) => "Everything that was checked works.".to_string(),
        (0, 1) => "Nothing failed, and 1 check needs a look.".to_string(),
        (0, warned) => format!("Nothing failed, and {warned} checks need a look."),
        (1, _) => "1 check failed.".to_string(),
        (failed, _) => format!("{failed} checks failed."),
    };
    context.output.note(&format!("\n{note}"));
}
