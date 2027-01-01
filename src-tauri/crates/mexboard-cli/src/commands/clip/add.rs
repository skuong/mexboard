use std::io::{IsTerminal, Read};

use clap::Args;
use mexboard_protocol::methods::clip_actions::{AddClip, AddClipParams};
use mexboard_protocol::ErrorCode;

use super::change::print_or_note;
use super::summary::label;
use crate::commands::Context;
use crate::error::{CliError, CliResult};

#[derive(Debug, Args)]
pub struct AddArgs {
    #[arg(
        help = "The text to copy. Use - or leave it out to read from stdin, where one line break at the end, as `echo` adds, is left out"
    )]
    pub text: Option<String>,
}

pub fn add(args: &AddArgs, context: &Context) -> CliResult<()> {
    let text = match args.text.as_deref() {
        Some("-") | None => without_final_line_break(read_stdin()?),
        Some(text) => text.to_string(),
    };
    if text.is_empty() {
        return Err(CliError::new(
            ErrorCode::InvalidRequest,
            "There's no text to copy.",
        ));
    }
    let clip = context
        .connect()?
        .call::<AddClip>(&AddClipParams { text })?;
    print_or_note(
        context,
        "mexboard.clip.add/v1",
        &clip,
        &format!("Copied, saved as {}", label(&clip)),
    );
    Ok(())
}

fn without_final_line_break(mut text: String) -> String {
    if text.ends_with('\n') {
        text.pop();
        if text.ends_with('\r') {
            text.pop();
        }
    }
    text
}

fn read_stdin() -> CliResult<String> {
    let mut stdin = std::io::stdin();
    if stdin.is_terminal() {
        return Err(
            CliError::new(ErrorCode::InvalidRequest, "Give the text to copy.")
                .with_hint("Such as: mxb clip add \"hello\", or wl-paste | mxb clip add -"),
        );
    }
    let mut text = String::new();
    stdin.read_to_string(&mut text).map_err(|error| {
        CliError::new(
            ErrorCode::InvalidRequest,
            format!("Couldn't read stdin as text: {error}"),
        )
    })?;
    Ok(text)
}

#[cfg(test)]
mod tests {
    use super::without_final_line_break;

    #[test]
    fn leaves_out_one_final_line_break() {
        assert_eq!(without_final_line_break("hi\n".into()), "hi");
        assert_eq!(without_final_line_break("hi\r\n".into()), "hi");
        assert_eq!(without_final_line_break("hi\n\n".into()), "hi\n");
        assert_eq!(without_final_line_break("hi".into()), "hi");
    }
}
