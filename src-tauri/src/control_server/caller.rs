use mexboard_protocol::methods::app::{ClientKind, Hello, HelloParams};
use mexboard_protocol::Method;
use serde_json::Value;

/// Who is on the other end of a connection, as its `app.hello` said.
/// Until a client says hello, it counts as the command line.
#[derive(Debug, Clone)]
pub struct Caller {
    pub name: String,
    pub kind: ClientKind,
}

impl Default for Caller {
    fn default() -> Self {
        Self {
            name: "an unnamed client".to_string(),
            kind: ClientKind::CommandLine,
        }
    }
}

impl Caller {
    pub fn is_agent(&self) -> bool {
        self.kind == ClientKind::Agent
    }

    /// The caller a hello introduces, or `None` for any other request.
    pub fn introduced_by(method: &str, params: &Value) -> Option<Self> {
        if method != Hello::NAME {
            return None;
        }
        let hello: HelloParams = serde_json::from_value(params.clone()).ok()?;
        Some(Self {
            name: hello.client,
            kind: hello.client_kind,
        })
    }
}
