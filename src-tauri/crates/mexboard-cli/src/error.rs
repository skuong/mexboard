use mexboard_protocol::{ErrorCode, ResponseError};
use serde_json::json;

/// Why a command failed, with what to do about it.
#[derive(Debug, Clone)]
pub struct CliError {
    pub code: ErrorCode,
    pub message: String,
    pub hint: Option<String>,
}

pub type CliResult<T> = Result<T, CliError>;

impl CliError {
    pub fn new(code: ErrorCode, message: impl Into<String>) -> Self {
        Self {
            code,
            message: message.into(),
            hint: None,
        }
    }

    pub fn with_hint(mut self, hint: impl Into<String>) -> Self {
        self.hint = Some(hint.into());
        self
    }

    pub fn internal(message: impl Into<String>) -> Self {
        Self::new(ErrorCode::Internal, message)
    }

    pub fn exit_code(&self) -> u8 {
        self.code.exit_code()
    }

    /// The error as `--json` prints it.
    pub fn to_json(&self) -> serde_json::Value {
        json!({
            "error": {
                "code": self.code,
                "message": self.message,
                "hint": self.hint,
                "docs": self.code.docs_url(),
            }
        })
    }
}

impl From<ResponseError> for CliError {
    fn from(error: ResponseError) -> Self {
        Self {
            code: error.data.code,
            message: error.message,
            hint: error.data.hint,
        }
    }
}
