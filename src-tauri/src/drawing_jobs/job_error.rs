use mexboard_protocol::{ErrorCode, ResponseError};
use serde::Deserialize;

#[derive(Debug, Clone, Deserialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct DrawingJobError {
    pub code: DrawingJobErrorCode,
    pub message: String,
    pub hint: Option<String>,
}

/// The errors a window may report. Each maps to one protocol error code.
#[derive(Debug, Clone, Copy, Deserialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub enum DrawingJobErrorCode {
    DrawingNotFound,
    SlideNotFound,
    DrawingChanged,
    DiagramNotUnderstood,
    IconNotFound,
    LibraryNotFound,
    DownloadFailed,
    InvalidRequest,
    Internal,
}

impl From<DrawingJobError> for ResponseError {
    fn from(error: DrawingJobError) -> Self {
        let code = match error.code {
            DrawingJobErrorCode::DrawingNotFound => ErrorCode::DrawingNotFound,
            DrawingJobErrorCode::SlideNotFound => ErrorCode::SlideNotFound,
            DrawingJobErrorCode::DrawingChanged => ErrorCode::DrawingChanged,
            DrawingJobErrorCode::DiagramNotUnderstood => ErrorCode::DiagramNotUnderstood,
            DrawingJobErrorCode::IconNotFound => ErrorCode::IconNotFound,
            DrawingJobErrorCode::LibraryNotFound => ErrorCode::LibraryNotFound,
            DrawingJobErrorCode::DownloadFailed => ErrorCode::DownloadFailed,
            DrawingJobErrorCode::InvalidRequest => ErrorCode::InvalidRequest,
            DrawingJobErrorCode::Internal => ErrorCode::Internal,
        };
        let response = ResponseError::new(code, error.message);
        match error.hint {
            Some(hint) => response.with_hint(hint),
            None => response,
        }
    }
}
