use std::path::Path;
use tokio::process::Command;

const ADD_LINK: &str = include_str!("add_link.applescript");
const REMOVE_LINK: &str = include_str!("remove_link.applescript");

/// What osascript prints when the user closes the password prompt.
const USER_CANCELED: &str = "(-128)";

pub async fn add_link(bundled_mxb: &Path) -> Result<(), String> {
    run(Command::new("/usr/bin/osascript")
        .args(["-e", ADD_LINK])
        .arg(bundled_mxb))
    .await
}

pub async fn remove_link() -> Result<(), String> {
    run(Command::new("/usr/bin/osascript").args(["-e", REMOVE_LINK])).await
}

async fn run(script: &mut Command) -> Result<(), String> {
    let output = script
        .output()
        .await
        .map_err(|error| format!("Mexboard couldn't ask for your password: {error}"))?;
    let problem = String::from_utf8_lossy(&output.stderr);
    if output.status.success() || problem.contains(USER_CANCELED) {
        return Ok(());
    }
    Err(format!(
        "Your Mac couldn't change /usr/local/bin/mxb: {}",
        problem.trim()
    ))
}
