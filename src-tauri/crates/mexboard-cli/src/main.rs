//! `mxb`: use Mexboard from a terminal, a script or an AI agent.
//!
//! The app owns every clip and setting. `mxb` only asks it, over the control
//! socket, so the two can never disagree about what's stored.

mod args;
mod clip_ref;
mod commands;
mod confirm;
mod connection;
mod error;
mod mcp;
mod output;

use std::process::ExitCode;

use clap::Parser;

use args::CliArgs;
use output::Output;

fn main() -> ExitCode {
    let cli = CliArgs::parse();
    let output = Output::new(&cli.global);
    match commands::run(cli.command, &cli.global, &output) {
        Ok(exit_code) => ExitCode::from(exit_code),
        Err(error) => {
            output.print_error(&error);
            ExitCode::from(error.exit_code())
        }
    }
}
