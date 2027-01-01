use std::io::{BufRead, IsTerminal, Write};

use mexboard_protocol::ErrorCode;

use crate::error::{CliError, CliResult};
use crate::global_options::GlobalOptions;

pub fn ask_before(options: &GlobalOptions, question: &str, yes_flag: &str) -> CliResult<()> {
    if !can_ask(options) {
        return Err(CliError::new(
            ErrorCode::NeedsConfirmation,
            "mxb needs a yes before this step.",
        )
        .with_hint(format!("Run it again with {yes_flag} to go ahead.")));
    }
    eprint!("{question} [y/N] ");
    std::io::stderr().flush().ok();
    let mut answer = String::new();
    std::io::stdin()
        .lock()
        .read_line(&mut answer)
        .map_err(|error| CliError::internal(error.to_string()))?;
    if matches!(answer.trim().to_lowercase().as_str(), "y" | "yes") {
        Ok(())
    } else {
        Err(CliError::new(
            ErrorCode::NeedsConfirmation,
            "Stopped, nothing was changed.",
        ))
    }
}

pub fn require_terminal(options: &GlobalOptions, what: &str) -> CliResult<()> {
    if can_ask(options) {
        Ok(())
    } else {
        Err(CliError::new(
            ErrorCode::NeedsTerminal,
            format!(
                "{what} works only in a terminal, so it can't be done from a script or an agent."
            ),
        ))
    }
}

fn can_ask(options: &GlobalOptions) -> bool {
    !options.no_input && std::io::stdin().is_terminal() && std::io::stderr().is_terminal()
}
