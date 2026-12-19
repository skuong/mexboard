use mexboard_protocol::methods::app::ClientKind;

/// Who a connection speaks for, as told to the app in the handshake.
#[derive(Debug, Clone)]
pub struct Client {
    /// Shown in the app's log and, for agents, in Settings.
    pub name: String,
    pub kind: ClientKind,
}

impl Client {
    pub fn command_line() -> Self {
        Self {
            name: format!("mxb {}", env!("CARGO_PKG_VERSION")),
            kind: ClientKind::CommandLine,
        }
    }

    /// An agent such as Claude Code, talking through `mxb mcp`.
    pub fn agent(agent_name: &str) -> Self {
        Self {
            name: format!("{agent_name} (mxb mcp {})", env!("CARGO_PKG_VERSION")),
            kind: ClientKind::Agent,
        }
    }
}
