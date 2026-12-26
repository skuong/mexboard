use std::io::{BufRead, BufReader, Write};
use std::path::Path;
use std::process::{Child, ChildStdin, ChildStdout, Command, Stdio};

use serde_json::{json, Value};

const CLIENT_NAME: &str = "claude-code";

/// An AI agent that started `mxb mcp` and talks to it over stdin and stdout.
pub struct Agent {
    server: Child,
    stdin: ChildStdin,
    stdout: BufReader<ChildStdout>,
    request_metadata: Option<Value>,
}

impl Agent {
    /// Introduces itself once, as agents did up to MCP 2025-11-25.
    pub fn with_handshake(socket: &Path) -> Self {
        let mut agent = Self::start(socket, None);
        agent.request(
            "initialize",
            json!({
                "protocolVersion": "2025-11-25",
                "capabilities": {},
                "clientInfo": { "name": CLIENT_NAME, "version": "1.0.0" },
            }),
        );
        agent.write(json!({ "jsonrpc": "2.0", "method": "notifications/initialized" }));
        agent
    }

    /// Introduces itself in every request, as agents do since MCP 2026-07-28.
    pub fn without_handshake(socket: &Path) -> Self {
        let metadata = json!({
            "io.modelcontextprotocol/protocolVersion": "2026-07-28",
            "io.modelcontextprotocol/clientCapabilities": {},
            "io.modelcontextprotocol/clientInfo": { "name": CLIENT_NAME, "version": "1.0.0" },
        });
        Self::start(socket, Some(metadata))
    }

    fn start(socket: &Path, request_metadata: Option<Value>) -> Self {
        let mut server = Command::new(env!("CARGO_BIN_EXE_mxb"))
            .arg("mcp")
            .env("MEXBOARD_CONTROL_SOCKET", socket)
            .stdin(Stdio::piped())
            .stdout(Stdio::piped())
            .spawn()
            .unwrap();
        Self {
            stdin: server.stdin.take().unwrap(),
            stdout: BufReader::new(server.stdout.take().unwrap()),
            server,
            request_metadata,
        }
    }

    pub fn call_tool(&mut self, name: &str, arguments: Value) -> Value {
        self.request(
            "tools/call",
            json!({ "name": name, "arguments": arguments }),
        )
    }

    fn request(&mut self, method: &str, mut params: Value) -> Value {
        if let Some(metadata) = &self.request_metadata {
            params["_meta"] = metadata.clone();
        }
        self.write(json!({ "jsonrpc": "2.0", "id": 1, "method": method, "params": params }));
        let mut answer = String::new();
        self.stdout.read_line(&mut answer).unwrap();
        serde_json::from_str(&answer).unwrap()
    }

    fn write(&mut self, message: Value) {
        writeln!(self.stdin, "{message}").unwrap();
    }
}

impl Drop for Agent {
    fn drop(&mut self) {
        let _ = self.server.kill();
        let _ = self.server.wait();
    }
}
