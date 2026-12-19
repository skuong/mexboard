use std::io::{IsTerminal, Write};
use std::path::PathBuf;

use base64::Engine;
use clap::Args;
use mexboard_protocol::methods::clip::{ClipContent, ClipRef, GetClip, GetClipParams};
use mexboard_protocol::ErrorCode;

use crate::clip_ref::parse_clip_ref;
use crate::commands::Context;
use crate::confirm::require_terminal;
use crate::error::{CliError, CliResult};

#[derive(Debug, Args)]
pub struct GetArgs {
    /// The clip's id, such as 412, or its place in the history, such as @1
    #[arg(value_parser = parse_clip_ref)]
    pub clip: ClipRef,
    /// Show a secret clip. Works only in a terminal
    #[arg(long)]
    pub reveal: bool,
    /// Write the content to this file instead of stdout
    #[arg(short, long, value_name = "FILE")]
    pub output: Option<PathBuf>,
}

pub fn run(args: &GetArgs, context: &Context) -> CliResult<()> {
    if args.reveal {
        require_terminal(context.options, "Showing a secret clip")?;
    }
    let params = GetClipParams {
        clip: args.clip,
        reveal: args.reveal,
    };
    let clip = context.connect()?.call::<GetClip>(&params)?;
    if context.output.is_json() {
        context.output.print_json("mexboard.clip.get/v1", &clip);
        return Ok(());
    }
    let bytes = content_bytes(&clip.content)?;
    match &args.output {
        Some(path) => {
            std::fs::write(path, &bytes).map_err(|error| {
                CliError::internal(format!("Couldn't write {}: {error}", path.display()))
            })?;
            context.output.note(&format!(
                "Saved clip {} to {}",
                clip.clip.id,
                path.display()
            ));
        }
        None => write_to_stdout(&clip.content, &bytes)?,
    }
    Ok(())
}

/// Text as written, a PNG for images, and one path per line for files.
fn content_bytes(content: &ClipContent) -> CliResult<Vec<u8>> {
    match content {
        ClipContent::Text { text } => Ok(text.as_bytes().to_vec()),
        ClipContent::Files { paths } => Ok(format!("{}\n", paths.join("\n")).into_bytes()),
        ClipContent::Image { png_base64 } => base64::engine::general_purpose::STANDARD
            .decode(png_base64)
            .map_err(|error| CliError::internal(format!("The image didn't decode: {error}"))),
    }
}

fn write_to_stdout(content: &ClipContent, bytes: &[u8]) -> CliResult<()> {
    let stdout = std::io::stdout();
    let is_terminal = stdout.is_terminal();
    if is_terminal && matches!(content, ClipContent::Image { .. }) {
        return Err(CliError::new(
            ErrorCode::InvalidRequest,
            "This clip is an image, which a terminal can't show.",
        )
        .with_hint("Save it with --output image.png, or send it to a file with > image.png."));
    }
    let mut stdout = stdout.lock();
    stdout
        .write_all(bytes)
        .map_err(|error| CliError::internal(error.to_string()))?;
    // A terminal prompt shouldn't start on the same line as the text.
    if is_terminal && !bytes.ends_with(b"\n") {
        stdout.write_all(b"\n").ok();
    }
    Ok(())
}
