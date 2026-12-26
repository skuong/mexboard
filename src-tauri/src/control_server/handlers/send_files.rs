use mexboard_protocol::methods::send_files::OpenSendDialogParams;
use mexboard_protocol::methods::Empty;
use mexboard_protocol::{ErrorCode, ResponseError};
use tauri::AppHandle;

use crate::file_transfers::{files_to_send, request_send};

pub async fn open_send_dialog(
    app: &AppHandle,
    params: OpenSendDialogParams,
) -> Result<Empty, ResponseError> {
    files_to_send(params.paths.clone())
        .await
        .map_err(|problem| ResponseError::new(ErrorCode::InvalidRequest, problem))?;
    request_send(app, params.paths);
    Ok(Empty::default())
}
