mod app_folders;
mod args;
mod clip_ref;
mod commands;
mod confirm;
mod connection;
mod error;
mod global_options;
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
