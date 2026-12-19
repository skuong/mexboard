use clap::{Args, Parser, Subcommand};
use clap_complete::Shell;

use crate::commands::clip::ClipCommand;
use crate::commands::settings::SettingsCommand;

/// Use Mexboard, the clipboard manager, from a terminal, a script or an AI agent.
#[derive(Debug, Parser)]
#[command(name = "mxb", version, propagate_version = true)]
#[command(after_help = "Examples:\n  mxb status\n  mxb clip list --limit 5\n  \
    wl-paste | mxb clip add -\n  mxb settings set sync.connectAutomatically false\n\n\
    Docs: https://mexboard.com/docs/cli")]
pub struct CliArgs {
    #[command(flatten)]
    pub global: GlobalOptions,
    #[command(subcommand)]
    pub command: Command,
}

#[derive(Debug, Clone, Args)]
#[command(next_help_heading = "Global options")]
pub struct GlobalOptions {
    /// Print JSON instead of text. MXB_JSON=1 turns it on for a whole session
    #[arg(long, global = true, env = "MXB_JSON", value_parser = clap::builder::BoolishValueParser::new(), default_value_t = false)]
    pub json: bool,
    /// Turn off colors. NO_COLOR does the same
    #[arg(long, global = true)]
    pub no_color: bool,
    /// Print only the data, no confirmations
    #[arg(short, long, global = true)]
    pub quiet: bool,
    /// Show each call to the app on stderr
    #[arg(short, long, global = true)]
    pub verbose: bool,
    /// Never ask a question; fail instead when a yes is needed
    #[arg(long, global = true)]
    pub no_input: bool,
    /// Fail instead of starting Mexboard when it isn't running
    #[arg(long, global = true)]
    pub no_start: bool,
    /// Seconds to wait for the app to answer
    #[arg(long, global = true, value_name = "SECONDS", default_value_t = 10)]
    pub timeout: u64,
}

#[derive(Debug, Subcommand)]
pub enum Command {
    /// What the app is doing: version, sync, encryption, history
    Status,
    /// List, read, copy and change clips in your history
    #[command(subcommand)]
    Clip(ClipCommand),
    /// Read and change settings
    #[command(subcommand)]
    Settings(SettingsCommand),
    /// Run every check and say how to fix what fails
    Doctor,
    /// Show the app's log
    Logs(LogsArgs),
    /// Show Mexboard's window
    Show,
    /// Paste the next older clip into the focused app
    PasteNext,
    /// Print the CLI, app and protocol versions
    Version,
    /// Print a shell completion script
    Completions {
        #[arg(value_enum)]
        shell: Shell,
    },
}

#[derive(Debug, Args)]
pub struct LogsArgs {
    /// How many of the newest lines to show
    #[arg(short = 'n', long, default_value_t = 50)]
    pub lines: usize,
    /// Keep printing new lines as they're written
    #[arg(short, long)]
    pub follow: bool,
}
