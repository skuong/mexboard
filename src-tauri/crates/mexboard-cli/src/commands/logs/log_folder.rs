use std::path::PathBuf;

use mexboard_protocol::methods::app::Status;
use mexboard_protocol::methods::Empty;
use mexboard_protocol::ErrorCode;

use crate::app_folders;
use crate::commands::Context;
use crate::connection::saved_mxb_access;
use crate::error::CliResult;

pub fn find(context: &Context) -> CliResult<PathBuf> {
    let from_app = context
        .connect_if_running()
        .and_then(|mut connection| connection.call::<Status>(&Empty::default()));
    match from_app {
        Ok(status) => Ok(PathBuf::from(status.paths.log_folder)),
        Err(error) if error.code == ErrorCode::MxbTurnedOff => Err(error),
        Err(_) => {
            saved_mxb_access::refuse_if_off()?;
            Ok(app_folders::log_folder())
        }
    }
}
