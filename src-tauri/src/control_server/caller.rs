use mexboard_protocol::methods::app::{ClientKind, Hello, HelloParams};
use mexboard_protocol::Method;
use serde_json::Value;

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
