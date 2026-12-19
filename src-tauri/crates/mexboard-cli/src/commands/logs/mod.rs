//! `mxb logs`: the newest lines of the app's log, without the app's help, so
//! it works when the app won't start.

mod log_folder;

use std::fs::File;
use std::io::{Read, Seek, SeekFrom, Write};
use std::path::{Path, PathBuf};
use std::time::Duration;

use mexboard_protocol::ErrorCode;

use super::Context;
use crate::args::LogsArgs;
use crate::error::{CliError, CliResult};

/// How far back from the end to look for the last lines.
const TAIL_BYTES: u64 = 1024 * 1024;

pub fn run(args: &LogsArgs, context: &Context) -> CliResult<()> {
    let folder = log_folder::find(context);
    let file = newest_log_file(&folder)?;
    context
        .output
        .note(&context.output.style.dim(&format!("{}", file.display())));
    let mut log = File::open(&file).map_err(|error| read_error(&file, error))?;
    let length = log.metadata().map(|metadata| metadata.len()).unwrap_or(0);
    log.seek(SeekFrom::Start(length.saturating_sub(TAIL_BYTES)))
        .map_err(|error| read_error(&file, error))?;
    let mut tail = Vec::new();
    log.read_to_end(&mut tail)
        .map_err(|error| read_error(&file, error))?;
    let tail = String::from_utf8_lossy(&tail);
    let lines: Vec<&str> = tail.lines().collect();
    for line in &lines[lines.len().saturating_sub(args.lines)..] {
        println!("{line}");
    }
    if args.follow {
        follow(&mut log)?;
    }
    Ok(())
}

/// Prints lines as they're written, until Ctrl+C.
fn follow(log: &mut File) -> CliResult<()> {
    let mut stdout = std::io::stdout();
    let mut chunk = Vec::new();
    loop {
        chunk.clear();
        log.read_to_end(&mut chunk)
            .map_err(|error| CliError::internal(error.to_string()))?;
        if chunk.is_empty() {
            std::thread::sleep(Duration::from_millis(500));
            continue;
        }
        stdout.write_all(&chunk).ok();
        stdout.flush().ok();
    }
}

fn newest_log_file(folder: &Path) -> CliResult<PathBuf> {
    let entries = std::fs::read_dir(folder).map_err(|_| no_log(folder))?;
    entries
        .filter_map(Result::ok)
        .filter(|entry| {
            entry
                .path()
                .extension()
                .is_some_and(|extension| extension == "log")
        })
        .max_by_key(|entry| {
            entry
                .metadata()
                .and_then(|metadata| metadata.modified())
                .ok()
        })
        .map(|entry| entry.path())
        .ok_or_else(|| no_log(folder))
}

fn no_log(folder: &Path) -> CliError {
    CliError::new(
        ErrorCode::InvalidRequest,
        format!("There's no log in {}.", folder.display()),
    )
    .with_hint("Mexboard writes its log from version 1.38. Start it once, then try again.")
}

fn read_error(file: &Path, error: std::io::Error) -> CliError {
    CliError::internal(format!("Couldn't read {}: {error}", file.display()))
}
