mod user_path;

use clap::Subcommand;

use super::path_list;
use crate::error::{CliError, CliResult};

#[derive(Debug, Clone, Copy, Subcommand)]
pub enum WindowsPathCommand {
    /// Let every terminal find mxb
    Add,
    /// Take mxb's folder out of the PATH again
    Remove,
}

pub fn run(command: WindowsPathCommand) -> CliResult<()> {
    let mxb_folder = mxb_folder()?;
    user_path::update(|path_list| match command {
        WindowsPathCommand::Add => path_list::with_folder(path_list, &mxb_folder),
        WindowsPathCommand::Remove => path_list::without_folder(path_list, &mxb_folder),
    })
    .map_err(|error| CliError::internal(format!("Couldn't change your PATH: {error}")))
}

fn mxb_folder() -> CliResult<String> {
    std::env::current_exe()
        .ok()
        .and_then(|mxb| Some(mxb.parent()?.to_str()?.to_string()))
        .ok_or_else(|| CliError::internal("Couldn't find mxb's own folder."))
}
