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
use crate::global_options::GlobalOptions;

#[derive(Debug, Parser)]
#[command(
    name = "mxb",
    version,
    propagate_version = true,
    about = "Use Mexboard, the clipboard manager, from a terminal, a script or an AI agent"
)]
#[command(after_help = "Examples:\n  mxb status\n  mxb clip list --limit 5\n  \
    wl-paste | mxb clip add -\n  mxb settings set sync.connectAutomatically false\n  \
    mxb slides apply Roadmap outline.json\n\n\
    mxb is off until you turn on \"Allow the mxb command\" in Mexboard's Settings.\n\n\
    Docs: https://mexboard.com/docs/cli")]
pub struct CliArgs {
    #[command(flatten)]
    pub global: GlobalOptions,
    #[command(subcommand)]
    pub command: Command,
}

#[derive(Debug, Subcommand)]
pub enum Command {
    #[command(about = "What the app is doing: version, sync, encryption, history")]
    Status,
    #[command(
        subcommand,
        about = "List, read, copy and change clips in your history"
    )]
    Clip(ClipCommand),
    #[command(subcommand, about = "Read and change settings")]
    Settings(SettingsCommand),
    #[command(subcommand, about = "List, read, open and picture your drawings")]
    Drawing(DrawingCommand),
    #[command(
        subcommand,
        about = "Make slides from an outline, and change one slide"
    )]
    Slides(SlidesCommand),
    #[command(
        subcommand,
        about = "Find Lucide icons and theSVG logos to use on slides"
    )]
    Icon(IconCommand),
    #[command(
        subcommand,
        about = "Find, add and list Excalidraw libraries, to use their items on slides"
    )]
    Library(LibraryCommand),
    #[command(
        about = "Present a drawing full screen, or rehearse it: `mxb present Roadmap --slide 2`"
    )]
    Present(PresentArgs),
    #[command(about = "Run every check and say how to fix what fails")]
    Doctor,
    #[command(about = "Show the app's log")]
    Logs(LogsArgs),
    #[command(about = "Show Mexboard's window")]
    Show,
    #[command(about = "Paste the next older clip into the focused app")]
    PasteNext,
    #[command(about = "Stop saving new copies until `mxb resume`, or for --minutes")]
    Pause(PauseArgs),
    #[command(about = "Save new copies again after `mxb pause`")]
    Resume,
    #[command(about = "Leave the next copy out of the history, such as a password")]
    SkipNext,
    #[command(about = "Open Mexboard's Send dialog with these files, to pick their devices")]
    Send(SendArgs),
    #[command(about = "Let AI agents use Mexboard: runs the MCP server on stdin and stdout")]
    Mcp(McpArgs),
    #[command(subcommand, about = "Help for AI agents")]
    Agent(AgentCommand),
    #[command(about = "Open the docs in your browser, such as `mxb docs cli`")]
    Docs {
        #[arg(help = "A docs page, such as cli, agents or errors")]
        topic: Option<String>,
    },
    #[command(about = "Print the CLI, app and protocol versions")]
    Version,
    #[cfg(windows)]
    #[command(subcommand, hide = true)]
    WindowsPath(WindowsPathCommand),
    #[command(about = "Print a shell completion script")]
    Completions {
        #[arg(value_enum)]
        shell: Shell,
    },
}

#[derive(Debug, Args)]
pub struct LogsArgs {
    #[arg(
        short = 'n',
        long,
        default_value_t = 50,
        help = "How many of the newest lines to show"
    )]
    pub lines: usize,
    #[arg(short, long, help = "Keep printing new lines as they're written")]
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
    #[command(about = "Show how to add Mexboard to Claude Code, Cursor or Codex")]
    Install(InstallArgs),
}
