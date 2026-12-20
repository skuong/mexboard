//! `mxb agent guide`, `mxb agent outline` and `mxb docs`: what agents and people read to learn Mexboard.

use clap::Subcommand;

use crate::commands::Context;
use crate::error::CliResult;
use crate::mcp::{AGENT_GUIDE, DECK_OUTLINE_GUIDE};

const DOCS_HOME: &str = "https://mexboard.com/docs";

#[derive(Debug, Subcommand)]
pub enum AgentCommand {
    /// Print the guide for AI agents that matches this version of mxb
    Guide,
    /// Print how to write a deck outline for `mxb slides apply`
    Outline,
}

pub fn run(command: AgentCommand) -> CliResult<()> {
    match command {
        AgentCommand::Guide => print!("{AGENT_GUIDE}"),
        AgentCommand::Outline => print!("{DECK_OUTLINE_GUIDE}"),
    }
    Ok(())
}

/// Opens a docs page, such as `cli` or `errors`, in the browser.
pub fn open_docs(topic: Option<&str>, context: &Context) -> CliResult<()> {
    let address = match topic {
        Some(topic) => format!("{DOCS_HOME}/{}", topic.trim_matches('/')),
        None => DOCS_HOME.to_string(),
    };
    println!("{address}");
    if !context.output.is_json() && open_in_browser(&address).is_err() {
        context
            .output
            .note("Couldn't open a browser, so open the address above.");
    }
    Ok(())
}

fn open_in_browser(address: &str) -> std::io::Result<()> {
    let mut command = if cfg!(target_os = "windows") {
        let mut command = std::process::Command::new("cmd");
        command.args(["/C", "start", "", address]);
        command
    } else if cfg!(target_os = "macos") {
        let mut command = std::process::Command::new("open");
        command.arg(address);
        command
    } else {
        let mut command = std::process::Command::new("xdg-open");
        command.arg(address);
        command
    };
    command
        .stdin(std::process::Stdio::null())
        .stdout(std::process::Stdio::null())
        .stderr(std::process::Stdio::null())
        .spawn()
        .map(|_| ())
}
