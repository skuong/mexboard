use mexboard_protocol::methods::app::{PasteNext, ShowWindow};
use mexboard_protocol::methods::Empty;

use super::Context;
use crate::error::CliResult;

pub fn show(context: &Context) -> CliResult<()> {
    context.connect()?.call::<ShowWindow>(&Empty::default())?;
    context.output.note("Showed Mexboard's window.");
    Ok(())
}

pub fn paste_next(context: &Context) -> CliResult<()> {
    context.connect()?.call::<PasteNext>(&Empty::default())?;
    Ok(())
}
