//! `mxb doctor`: each check says what it found and, when it doesn't pass,
//! what to do. Check ids are stable so scripts and agents can look for them.

mod desktop_checks;
mod sync_checks;

use mexboard_protocol::methods::doctor::{Check, CheckStatus, DoctorReport};
use tauri::{AppHandle, Manager};

use crate::database::Database;

pub async fn run(app: &AppHandle) -> DoctorReport {
    let mut checks = vec![history_check(app)];
    checks.push(desktop_checks::clipboard_access(app).await);
    checks.push(desktop_checks::saving_new_copies(app));
    checks.extend(desktop_checks::shortcuts(app));
    checks.push(desktop_checks::paste_permission());
    checks.extend(sync_checks::all(app).await);
    DoctorReport { checks }
}

fn history_check(app: &AppHandle) -> Check {
    match app.state::<Database>().get_all(1, 0) {
        Ok((_, count)) => Check::new(
            "history.database",
            "History can be read",
            CheckStatus::Pass,
            format!("{count} clips saved."),
        ),
        Err(error) => Check::new(
            "history.database",
            "History can be read",
            CheckStatus::Fail,
            error.to_string(),
        )
        .with_fix("Restart Mexboard. If it still fails, run `mxb logs` and report what it shows."),
    }
}
