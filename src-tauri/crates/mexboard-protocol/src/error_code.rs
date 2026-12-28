use serde::{Deserialize, Serialize};

/// Every error a Mexboard client can see. The docs list each one with its
/// fix, at the address [`ErrorCode::docs_url`] returns.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "SCREAMING_SNAKE_CASE")]
pub enum ErrorCode {
    /// The request isn't valid JSON-RPC, or its parameters don't fit the method.
    InvalidRequest,
    /// The app doesn't know the method, usually because it's older than the client.
    UnknownMethod,
    /// The client and the app speak different protocol versions.
    ProtocolMismatch,
    /// The app isn't running and the client may not start it.
    AppNotRunning,
    /// The client started the app, but it didn't answer in time.
    AppStartFailed,
    /// The app didn't answer within the timeout.
    Timeout,
    ClipNotFound,
    UnknownSetting,
    DrawingNotFound,
    /// No slide in the drawing has that number, key or name.
    SlideNotFound,
    /// The drawing changed after the revision the client read.
    DrawingChanged,
    /// Another drawing already has the name.
    DrawingNameTaken,
    /// A Mermaid diagram couldn't be read.
    DiagramNotUnderstood,
    /// No Lucide icon, theSVG logo or library item has that name.
    IconNotFound,
    /// No library on libraries.excalidraw.com has that name.
    LibraryNotFound,
    /// A logo or an Excalidraw library couldn't be downloaded.
    DownloadFailed,
    InvalidSettingValue,
    /// A shortcut is already taken by another action or app.
    ShortcutUnavailable,
    /// Reading or writing the system clipboard failed.
    ClipboardFailed,
    /// The step needs a yes, and there is no terminal to ask in.
    NeedsConfirmation,
    /// Showing a secret clip needs an interactive terminal.
    NeedsTerminal,
    /// An agent asked, but "Let agents use Mexboard" is off in Settings.
    AgentsTurnedOff,
    /// An agent asked for a secret clip, which agents never see.
    SecretHidden,
    /// Agents may not take this step, such as clearing the history.
    NotAllowedForAgents,
    /// Something went wrong inside the app.
    Internal,
}

impl ErrorCode {
    /// The JSON-RPC error code sent on the wire.
    pub fn json_rpc_code(self) -> i64 {
        match self {
            Self::InvalidRequest => -32602,
            Self::UnknownMethod => -32601,
            Self::Internal => -32603,
            // Application errors use the range JSON-RPC leaves to servers.
            other => -32000 - other.exit_code() as i64,
        }
    }

    /// The process exit code the CLI uses for this error.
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
            Self::InvalidSettingValue | Self::DiagramNotUnderstood => 2,
            Self::ClipboardFailed | Self::DownloadFailed | Self::Internal => 1,
        }
    }

    /// Where the docs explain this error and how to fix it.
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
    fn keeps_application_codes_out_of_the_reserved_range() {
        assert_eq!(ErrorCode::ClipNotFound.json_rpc_code(), -32003);
        assert!(ErrorCode::Timeout.json_rpc_code() > -32099);
    }
}
