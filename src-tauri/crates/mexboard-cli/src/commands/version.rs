use mexboard_protocol::PROTOCOL_VERSION;
use serde_json::json;

use super::Context;
use crate::error::CliResult;

const CLI_VERSION: &str = env!("CARGO_PKG_VERSION");

/// Prints both versions. The app's is missing when it isn't running, which
/// isn't an error here.
pub fn run(context: &Context) -> CliResult<()> {
    let app_version = context
        .connect_if_running()
        .ok()
        .map(|connection| connection.app_version);
    if context.output.is_json() {
        let versions =
            json!({ "cli": CLI_VERSION, "app": app_version, "protocol": PROTOCOL_VERSION });
        context.output.print_json("mexboard.version/v1", &versions);
        return Ok(());
    }
    println!("mxb {CLI_VERSION} (protocol {PROTOCOL_VERSION})");
    match app_version {
        Some(version) => println!("Mexboard {version}"),
        None => println!("Mexboard isn't running"),
    }
    Ok(())
}
