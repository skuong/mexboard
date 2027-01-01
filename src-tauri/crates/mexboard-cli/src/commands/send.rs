use std::path::{Path, PathBuf};

use clap::Args;
use mexboard_protocol::methods::send_files::{OpenSendDialog, OpenSendDialogParams};
use mexboard_protocol::ErrorCode;

use super::Context;
use crate::error::{CliError, CliResult};

#[derive(Debug, Args)]
#[command(after_help = "Example:\n  mxb send report.pdf photos/*.jpg")]
pub struct SendArgs {
    #[arg(required = true, value_name = "FILE", help = "The files to send")]
    pub files: Vec<PathBuf>,
}

pub fn run(args: &SendArgs, context: &Context) -> CliResult<()> {
    let paths = args
        .files
        .iter()
        .map(|file| absolute_path(file))
        .collect::<CliResult<Vec<String>>>()?;
    context
        .connect()?
        .call::<OpenSendDialog>(&OpenSendDialogParams { paths })?;
    context
        .output
        .note("Opened Mexboard's window. Pick the devices to send to there.");
    Ok(())
}

fn absolute_path(file: &Path) -> CliResult<String> {
    std::path::absolute(file)
        .ok()
        .and_then(|path| path.to_str().map(String::from))
        .ok_or_else(|| {
            CliError::new(
                ErrorCode::InvalidRequest,
                format!("mxb can't read the path {}.", file.display()),
            )
        })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn names_files_from_the_folder_mxb_runs_in() {
        let here = std::env::current_dir().unwrap();
        assert_eq!(
            absolute_path(Path::new("notes.txt")).unwrap(),
            here.join("notes.txt").to_str().unwrap()
        );
    }
}
