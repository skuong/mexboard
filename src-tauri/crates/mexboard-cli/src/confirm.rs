use std::io::{BufRead, IsTerminal, Write};

use mexboard_protocol::ErrorCode;

use crate::args::GlobalOptions;
use crate::error::{CliError, CliResult};

/// Asks a yes-or-no question on the terminal before something that can't be
/// undone. Scripts and agents pass `--yes` instead, since they can't answer.
pub fn ask_before(options: &GlobalOptions, question: &str, yes_flag: &str) -> CliResult<()> {
    if !can_ask(options) {
        return Err(CliError::new(
            ErrorCode::NeedsConfirmation,
            "This can't be undone, so mxb needs a yes first.",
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

/// For steps that only a person at a terminal may take, such as showing a
/// secret clip. An agent's pipe never counts.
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
