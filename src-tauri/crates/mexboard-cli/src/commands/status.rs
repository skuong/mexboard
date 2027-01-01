use mexboard_protocol::methods::app::{AppStatus, Status};
use mexboard_protocol::methods::Empty;

use super::saving::describe;
use super::Context;
use crate::error::CliResult;
use crate::output::Format;

pub fn run(context: &Context) -> CliResult<()> {
    let status = context
        .connect_if_running()?
        .call::<Status>(&Empty::default())?;
    match context.output.format {
        Format::Json => context.output.print_json("mexboard.status/v1", &status),
        Format::Human | Format::Plain => print_status(&status, context),
    }
    Ok(())
}

fn print_status(status: &AppStatus, context: &Context) {
    let style = &context.output.style;
    let platform = match &status.display_server {
        Some(display_server) => format!("{}, {display_server}", status.os),
        None => status.os.clone(),
    };
    println!(
        "{} ({}) on {platform}",
        style.bold(&format!("Mexboard {}", status.app_version)),
        status.release_channel
    );
    let rows = [
        ("Signed in", yes_or_no(status.signed_in).to_string()),
        (
            "Sync",
            if status.sync_connected {
                "connected"
            } else {
                "not connected"
            }
            .to_string(),
        ),
        ("Encryption", encryption_line(status)),
        ("History", history_line(status)),
        (
            "Agents",
            if status.agents_allowed {
                "allowed"
            } else {
                "off"
            }
            .to_string(),
        ),
        ("Data folder", status.paths.data_folder.clone()),
        ("Log folder", status.paths.log_folder.clone()),
        ("Settings file", status.paths.settings_file.clone()),
    ];
    for (label, value) in rows {
        println!("{}  {value}", style.dim(&format!("{label:<13}")));
    }
}

fn encryption_line(status: &AppStatus) -> String {
    match &status.encryption.key_fingerprint {
        Some(fingerprint) => format!("{} (Encryption key {fingerprint})", status.encryption.state),
        None => status.encryption.state.clone(),
    }
}

fn history_line(status: &AppStatus) -> String {
    let saving = match status.saving {
        Some(saving) => describe(saving),
        None if status.monitoring => "saving new copies".to_string(),
        None => "paused".to_string(),
    };
    format!("{} clips, {saving}", status.clip_count)
}

fn yes_or_no(value: bool) -> &'static str {
    if value {
        "yes"
    } else {
        "no"
    }
}
