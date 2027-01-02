mod limited_reports;

use mexboard_protocol::methods::doctor::{Check, CheckStatus, DoctorReport, RunDoctor};
use mexboard_protocol::methods::Empty;
use mexboard_protocol::ErrorCode;

use super::Context;
use crate::connection::AppConnection;
use crate::error::CliResult;
use limited_reports::{not_running_report, turned_off_report};

pub fn run(context: &Context) -> CliResult<u8> {
    let report = match context.connect_if_running() {
        Ok(connection) => report_from_app(connection)?,
        Err(error) if error.code == ErrorCode::AppNotRunning => not_running_report(&error),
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

fn report_from_app(mut connection: AppConnection) -> CliResult<DoctorReport> {
    let detail = format!("Mexboard {} answered.", connection.app_version);
    let running = Check::new("app.running", "App is running", CheckStatus::Pass, detail);
    let mut report = match connection.call::<RunDoctor>(&Empty::default()) {
        Ok(report) => report,
        Err(error) if error.code == ErrorCode::MxbTurnedOff => turned_off_report(&error),
        Err(error) => return Err(error),
    };
    report.checks.insert(0, running);
    Ok(report)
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
