use mexboard_protocol::methods::app::ClientKind;

#[derive(Debug, Clone)]
pub struct Client {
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

    pub fn agent(agent_name: &str) -> Self {
        Self {
            name: format!("{agent_name} (mxb mcp {})", env!("CARGO_PKG_VERSION")),
            kind: ClientKind::Agent,
        }
    }
}
