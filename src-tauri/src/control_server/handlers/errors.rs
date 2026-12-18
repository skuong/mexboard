use mexboard_protocol::{ErrorCode, ResponseError};

use crate::database;

pub fn from_database(error: database::Error) -> ResponseError {
    match error {
        database::Error::NotFound(id) => clip_not_found(&format!("clip {id}")),
        other => ResponseError::new(
            ErrorCode::Internal,
            format!("The history couldn't be read: {other}"),
        ),
    }
}

pub fn clip_not_found(which: &str) -> ResponseError {
    ResponseError::new(
        ErrorCode::ClipNotFound,
        format!("There's no {which} in the history."),
    )
    .with_hint("Run `mxb clip list` to see the clips and their ids.")
}

/// For the clipboard and paste helpers, which report errors as text.
pub fn clipboard_failed(error: String) -> ResponseError {
    ResponseError::new(
        ErrorCode::ClipboardFailed,
        format!("The clipboard didn't take it: {error}"),
    )
    .with_hint("Run `mxb doctor` to check clipboard access.")
}
