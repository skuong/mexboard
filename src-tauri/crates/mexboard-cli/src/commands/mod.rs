pub mod agent;
pub mod clip;
mod doctor;
pub mod drawing;
pub mod icon;
pub mod library;
mod logs;
pub mod mcp_install;
#[cfg(any(windows, test))]
mod path_list;
mod png_output;
pub mod saving;
pub mod send;
pub mod settings;
pub mod slides;
mod status;
mod version;
mod window;
#[cfg(windows)]
pub mod windows_path;

use clap::CommandFactory;
use mexboard_protocol::methods::saving::SavingChange;

use crate::args::{CliArgs, Command, McpArgs, McpCommand};
use crate::connection::{AppConnection, WhenNotRunning};
use crate::error::CliResult;
use crate::global_options::GlobalOptions;
use crate::output::Output;

pub struct Context<'a> {
    pub options: &'a GlobalOptions,
    pub output: &'a Output,
}

impl Context<'_> {
    pub fn connect(&self) -> CliResult<AppConnection> {
        AppConnection::open(self.options, WhenNotRunning::StartIt)
    }

    pub fn connect_if_running(&self) -> CliResult<AppConnection> {
        AppConnection::open(self.options, WhenNotRunning::Fail)
    }

    pub fn connect_with_timeout(&self, seconds: u64) -> CliResult<AppConnection> {
        let options = self.options.with_timeout_at_least(seconds);
        AppConnection::open(&options, WhenNotRunning::StartIt)
    }
}

pub fn run(command: Command, options: &GlobalOptions, output: &Output) -> CliResult<u8> {
    let context = Context { options, output };
    match command {
        Command::Status => status::run(&context),
        Command::Clip(command) => clip::run(command, &context),
        Command::Settings(command) => settings::run(command, &context),
        Command::Drawing(command) => drawing::run(command, &context),
        Command::Slides(command) => slides::run(command, &context),
        Command::Icon(command) => icon::run(command, &context),
        Command::Library(command) => library::run(command, &context),
        Command::Present(args) => drawing::present(&args, &context),
        Command::Doctor => return doctor::run(&context),
        Command::Logs(args) => logs::run(&args, &context),
        Command::Show => window::show(&context),
        Command::PasteNext => window::paste_next(&context),
        Command::Pause(args) => saving::pause(&args, &context),
        Command::Resume => saving::change_saving(SavingChange::Resume, &context),
        Command::SkipNext => saving::change_saving(SavingChange::SkipNextCopy, &context),
        Command::Send(args) => send::run(&args, &context),
        Command::Mcp(McpArgs { command: None }) => crate::mcp::run(options),
        Command::Mcp(McpArgs {
            command: Some(McpCommand::Install(args)),
        }) => mcp_install::run(&args, &context),
        Command::Agent(command) => agent::run(command),
        Command::Docs { topic } => agent::open_docs(topic.as_deref(), &context),
        Command::Version => version::run(&context),
        #[cfg(windows)]
        Command::WindowsPath(command) => windows_path::run(command),
        Command::Completions { shell } => {
            clap_complete::generate(
                shell,
                &mut CliArgs::command(),
                "mxb",
                &mut std::io::stdout(),
            );
            Ok(())
        }
    }
    .map(|()| 0)
}
