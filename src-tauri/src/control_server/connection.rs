use mexboard_protocol::{ErrorCode, Request, Response, ResponseError, MAX_MESSAGE_BYTES};
use tauri::AppHandle;
use tokio::io::{AsyncBufReadExt, AsyncRead, AsyncReadExt, AsyncWrite, AsyncWriteExt, BufReader};

use super::router;

/// Answers one client's requests, one line each, until it hangs up.
pub async fn serve<R, W>(app: &AppHandle, reader: R, mut writer: W)
where
    R: AsyncRead + Unpin,
    W: AsyncWrite + Unpin,
{
    let mut reader = BufReader::new(reader);
    let mut line = String::new();
    loop {
        line.clear();
        let read = (&mut reader)
            .take(MAX_MESSAGE_BYTES as u64)
            .read_line(&mut line)
            .await;
        match read {
            Ok(0) => return,
            Ok(_) => {}
            Err(error) => return log::debug!("A control socket client left: {error}"),
        }
        let is_too_long = !line.ends_with('\n') && line.len() >= MAX_MESSAGE_BYTES;
        let response = if is_too_long {
            Response::failure(
                None,
                ResponseError::new(ErrorCode::InvalidRequest, "The request is too long."),
            )
        } else {
            answer(app, &line).await
        };
        let Ok(mut text) = serde_json::to_string(&response) else {
            return log::error!("Couldn't write a control socket answer");
        };
        text.push('\n');
        if writer.write_all(text.as_bytes()).await.is_err() || is_too_long {
            return;
        }
    }
}

async fn answer(app: &AppHandle, line: &str) -> Response {
    let request: Request = match serde_json::from_str(line) {
        Ok(request) => request,
        Err(error) => {
            let message = format!("The request isn't JSON-RPC: {error}");
            return Response::failure(None, ResponseError::new(ErrorCode::InvalidRequest, message));
        }
    };
    match router::dispatch(app, &request.method, request.params).await {
        Ok(result) => Response::success(request.id, result),
        Err(error) => Response::failure(Some(request.id), error),
    }
}
