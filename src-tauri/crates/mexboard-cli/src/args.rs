use clap::{Args, Parser, Subcommand};
use clap_complete::Shell;

use crate::commands::agent::AgentCommand;
use crate::commands::clip::ClipCommand;
use crate::commands::drawing::{DrawingCommand, PresentArgs};
use crate::commands::icon::IconCommand;
use crate::commands::library::LibraryCommand;
use crate::commands::mcp_install::InstallArgs;
use crate::commands::saving::PauseArgs;
use crate::commands::send::SendArgs;
use crate::commands::settings::SettingsCommand;
use crate::commands::slides::SlidesCommand;
#[cfg(windows)]
use crate::commands::windows_path::WindowsPathCommand;

/// Use Mexboard, the clipboard manager, from a terminal, a script or an AI agent.
#[derive(Debug, Parser)]
#[command(name = "mxb", version, propagate_version = true)]
#[command(after_help = "Examples:\n  mxb status\n  mxb clip list --limit 5\n  \
    wl-paste | mxb clip add -\n  mxb settings set sync.connectAutomatically false\n  \
    mxb slides apply Roadmap outline.json\n\n\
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

impl GlobalOptions {
    /// The same options with at least this timeout, for slow work such as
    /// laying out slides.
    pub fn with_timeout_at_least(&self, seconds: u64) -> Self {
        Self {
            timeout: self.timeout.max(seconds),
            ..self.clone()
        }
    }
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
    /// List, read, open and picture your drawings
    #[command(subcommand)]
    Drawing(DrawingCommand),
    /// Make slides from an outline, and change one slide
    #[command(subcommand)]
    Slides(SlidesCommand),
    /// Find Lucide icons and theSVG logos to use on slides
    #[command(subcommand)]
    Icon(IconCommand),
    /// Find, add and list Excalidraw libraries, to use their items on slides
    #[command(subcommand)]
    Library(LibraryCommand),
    /// Present a drawing full screen, or rehearse it: `mxb present Roadmap --slide 2`
    Present(PresentArgs),
    /// Run every check and say how to fix what fails
    Doctor,
    /// Show the app's log
    Logs(LogsArgs),
    /// Show Mexboard's window
    Show,
    /// Paste the next older clip into the focused app
    PasteNext,
    /// Stop saving new copies until `mxb resume`, or for --minutes
    Pause(PauseArgs),
    /// Save new copies again after `mxb pause`
    Resume,
    /// Leave the next copy out of the history, such as a password
    SkipNext,
    /// Open Mexboard's Send dialog with these files, to pick their devices
    Send(SendArgs),
    /// Let AI agents use Mexboard: runs the MCP server on stdin and stdout
    Mcp(McpArgs),
    /// Help for AI agents
    #[command(subcommand)]
    Agent(AgentCommand),
    /// Open the docs in your browser, such as `mxb docs cli`
    Docs {
        /// A docs page, such as cli, agents or errors
        topic: Option<String>,
    },
    /// Print the CLI, app and protocol versions
    Version,
    /// What the Windows installers run so that every terminal finds mxb
    #[cfg(windows)]
    #[command(subcommand, hide = true)]
    WindowsPath(WindowsPathCommand),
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

#[derive(Debug, Args)]
#[command(
    after_help = "Agents start `mxb mcp` themselves. To add Mexboard to one:\n  \
    mxb mcp install --client claude-code"
)]
pub struct McpArgs {
    #[command(subcommand)]
    pub command: Option<McpCommand>,
}

#[derive(Debug, Subcommand)]
pub enum McpCommand {
    /// Show how to add Mexboard to Claude Code, Cursor or Codex
    Install(InstallArgs),
}
