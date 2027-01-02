use crate::{ErrorCode, ResponseError};

pub const MXB_ALLOWED_FIELD: &str = "mxbAllowed";

pub fn mxb_turned_off() -> ResponseError {
    ResponseError::new(
        ErrorCode::MxbTurnedOff,
        "mxb is turned off, so nothing was read or changed.",
    )
    .with_hint(
        "Turn on \"Allow the mxb command\" in Mexboard's Settings, under Command line. \
         Only the person using this computer can.",
    )
}
