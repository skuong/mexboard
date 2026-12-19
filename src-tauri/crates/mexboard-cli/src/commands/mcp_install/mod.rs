//! `mxb mcp install`: shows how to add Mexboard to an agent, and writes the
//! agent's config file after a yes.

mod config_file;

use std::path::PathBuf;

use clap::{Args, ValueEnum};

use crate::commands::Context;
use crate::confirm::ask_before;
use crate::error::{CliError, CliResult};
use config_file::ConfigChange;

#[derive(Debug, Clone, Copy, ValueEnum)]
pub enum AgentApp {
    ClaudeCode,
    Cursor,
    Codex,
}

#[derive(Debug, Args)]
pub struct InstallArgs {
    /// The agent to set up
    #[arg(long, value_enum)]
    pub client: AgentApp,
    /// Write the agent's config file instead of only printing the change
    #[arg(long)]
    pub write: bool,
    /// Write without asking first
    #[arg(long)]
    pub yes: bool,
}

pub fn run(args: &InstallArgs, context: &Context) -> CliResult<()> {
    let command = mxb_path()?;
    let Some(change) = ConfigChange::for_app(args.client, &command)? else {
        // Claude Code keeps its config itself, so it gets a command to run.
        println!("Run this to add Mexboard to Claude Code for all your projects:\n");
        println!("  claude mcp add --scope user mexboard -- \"{command}\" mcp");
        return Ok(());
    };
    if !args.write {
        println!(
            "Add this to {}:\n\n{}",
            change.path.display(),
            change.snippet
        );
        context
            .output
            .note("\nOr run it again with --write and mxb adds it for you.");
        return Ok(());
    }
    if change.is_already_there() {
        context.output.note(&format!(
            "Mexboard is already in {}.",
            change.path.display()
        ));
        return Ok(());
    }
    if !args.yes {
        eprintln!(
            "mxb will add this to {}:\n\n{}\n",
            change.path.display(),
            change.snippet
        );
        ask_before(context.options, "Write it?", "--yes")?;
    }
    change.write()?;
    context.output.note(&format!(
        "Added Mexboard to {}. Restart the agent, then turn on \"Let agents use \
         Mexboard\" in Mexboard's Settings.",
        change.path.display()
    ));
    Ok(())
}

/// The full path to this mxb, because agents often start servers with a
/// shorter PATH than your terminal.
fn mxb_path() -> CliResult<String> {
    std::env::current_exe()
        .map(|path| path.display().to_string())
        .map_err(|error| CliError::internal(format!("Couldn't find mxb's own path: {error}")))
}

pub(super) fn home_folder() -> CliResult<PathBuf> {
    std::env::var_os("HOME")
        .or_else(|| std::env::var_os("USERPROFILE"))
        .map(PathBuf::from)
        .ok_or_else(|| CliError::internal("Couldn't find your home folder."))
}
