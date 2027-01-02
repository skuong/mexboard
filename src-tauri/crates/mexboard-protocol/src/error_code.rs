use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "SCREAMING_SNAKE_CASE")]
pub enum ErrorCode {
    InvalidRequest,
    UnknownMethod,
    ProtocolMismatch,
    AppNotRunning,
    AppStartFailed,
    Timeout,
    ClipNotFound,
    UnknownSetting,
    DrawingNotFound,
    SlideNotFound,
    DrawingChanged,
    DrawingNameTaken,
    DiagramNotUnderstood,
    IconNotFound,
    LibraryNotFound,
    DownloadFailed,
    InvalidSettingValue,
    ShortcutUnavailable,
    ClipboardFailed,
    NeedsConfirmation,
    NeedsTerminal,
    MxbTurnedOff,
    AgentsTurnedOff,
    SecretHidden,
    NotAllowedForAgents,
    Internal,
}

const FIRST_SERVER_ERROR: i64 = -32000;

impl ErrorCode {
    pub fn json_rpc_code(self) -> i64 {
        match self {
            Self::InvalidRequest => -32602,
            Self::UnknownMethod => -32601,
            Self::Internal => -32603,
            other => FIRST_SERVER_ERROR - other.exit_code() as i64,
        }
    }

    pub fn exit_code(self) -> u8 {
        match self {
            Self::InvalidRequest | Self::UnknownMethod => 2,
            Self::ClipNotFound | Self::UnknownSetting => 3,
            Self::DrawingNotFound | Self::SlideNotFound => 3,
            Self::IconNotFound | Self::LibraryNotFound => 3,
            Self::AppNotRunning | Self::AppStartFailed | Self::Timeout => 4,
            Self::ProtocolMismatch => 4,
            Self::NeedsConfirmation | Self::NeedsTerminal => 5,
            Self::AgentsTurnedOff | Self::SecretHidden | Self::NotAllowedForAgents => 5,
            Self::ShortcutUnavailable | Self::DrawingChanged | Self::DrawingNameTaken => 6,
            Self::MxbTurnedOff => 7,
            Self::InvalidSettingValue | Self::DiagramNotUnderstood => 2,
            Self::ClipboardFailed | Self::DownloadFailed | Self::Internal => 1,
        }
    }

    pub fn docs_url(self) -> String {
        let slug = serde_json::to_value(self)
            .ok()
            .and_then(|value| value.as_str().map(str::to_lowercase))
            .unwrap_or_default()
            .replace('_', "-");
        format!("https://mexboard.com/docs/errors#{slug}")
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn serializes_as_screaming_snake_case() {
        let json = serde_json::to_string(&ErrorCode::ClipNotFound).unwrap();
        assert_eq!(json, "\"CLIP_NOT_FOUND\"");
    }

    #[test]
    fn links_each_code_to_its_docs_entry() {
        assert_eq!(
            ErrorCode::AppNotRunning.docs_url(),
            "https://mexboard.com/docs/errors#app-not-running"
        );
    }

    #[test]
    fn scripts_can_tell_that_mxb_is_off_from_every_other_error() {
        assert_eq!(ErrorCode::MxbTurnedOff.exit_code(), 7);
        assert_eq!(ErrorCode::AgentsTurnedOff.exit_code(), 5);
    }

    #[test]
    fn keeps_application_codes_out_of_the_reserved_range() {
        assert_eq!(ErrorCode::ClipNotFound.json_rpc_code(), -32003);
        assert!(ErrorCode::Timeout.json_rpc_code() > -32099);
    }
}
