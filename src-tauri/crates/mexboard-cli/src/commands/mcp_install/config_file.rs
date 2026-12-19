use std::path::PathBuf;

use serde_json::{json, Value};

use super::{home_folder, AgentApp};
use crate::error::{CliError, CliResult};

/// The lines Mexboard adds to one agent's config file.
pub struct ConfigChange {
    pub path: PathBuf,
    pub snippet: String,
    format: Format,
}

enum Format {
    /// Cursor's `mcp.json`, merged under `mcpServers`.
    Json(Value),
    /// Codex's `config.toml`, added as a new table at the end.
    Toml,
}

const TOML_TABLE: &str = "[mcp_servers.mexboard]";

impl ConfigChange {
    /// The change for `app`, or `None` for Claude Code, which has its own command.
    pub fn for_app(app: AgentApp, command: &str) -> CliResult<Option<Self>> {
        let home = home_folder()?;
        Ok(match app {
            AgentApp::ClaudeCode => None,
            AgentApp::Cursor => {
                let server = json!({ "command": command, "args": ["mcp"] });
                let snippet = json!({ "mcpServers": { "mexboard": server } });
                Some(Self {
                    path: home.join(".cursor").join("mcp.json"),
                    snippet: serde_json::to_string_pretty(&snippet).unwrap_or_default(),
                    format: Format::Json(server),
                })
            }
            AgentApp::Codex => Some(Self {
                path: home.join(".codex").join("config.toml"),
                snippet: format!("{TOML_TABLE}\ncommand = {command:?}\nargs = [\"mcp\"]"),
                format: Format::Toml,
            }),
        })
    }

    pub fn is_already_there(&self) -> bool {
        let existing = std::fs::read_to_string(&self.path).unwrap_or_default();
        match &self.format {
            Format::Json(_) => serde_json::from_str::<Value>(&existing)
                .is_ok_and(|config| config["mcpServers"]["mexboard"].is_object()),
            Format::Toml => existing.lines().any(|line| line.trim() == TOML_TABLE),
        }
    }

    pub fn write(&self) -> CliResult<()> {
        let existing = std::fs::read_to_string(&self.path).unwrap_or_default();
        let updated = match &self.format {
            Format::Json(server) => merged_json(&existing, server)?,
            Format::Toml if existing.trim().is_empty() => format!("{}\n", self.snippet),
            Format::Toml => format!("{}\n\n{}\n", existing.trim_end(), self.snippet),
        };
        if let Some(folder) = self.path.parent() {
            std::fs::create_dir_all(folder).map_err(|error| cant_write(self, error))?;
        }
        std::fs::write(&self.path, updated).map_err(|error| cant_write(self, error))
    }
}

/// Adds Mexboard under `mcpServers` and keeps every other entry.
fn merged_json(existing: &str, server: &Value) -> CliResult<String> {
    let mut config: Value = if existing.trim().is_empty() {
        json!({})
    } else {
        serde_json::from_str(existing).map_err(|error| {
            CliError::internal(format!(
                "The config file isn't valid JSON, so mxb left it alone: {error}"
            ))
        })?
    };
    if !config["mcpServers"].is_object() {
        config["mcpServers"] = json!({});
    }
    config["mcpServers"]["mexboard"] = server.clone();
    Ok(format!(
        "{}\n",
        serde_json::to_string_pretty(&config).unwrap_or_default()
    ))
}

fn cant_write(change: &ConfigChange, error: std::io::Error) -> CliError {
    CliError::internal(format!("Couldn't write {}: {error}", change.path.display()))
}

#[cfg(test)]
mod tests {
    use super::merged_json;
    use serde_json::{json, Value};

    #[test]
    fn keeps_other_servers() {
        let existing = r#"{"mcpServers":{"other":{"command":"x"}},"theme":"dark"}"#;
        let merged: Value =
            serde_json::from_str(&merged_json(existing, &json!({"command": "mxb"})).unwrap())
                .unwrap();
        assert_eq!(merged["mcpServers"]["other"]["command"], "x");
        assert_eq!(merged["mcpServers"]["mexboard"]["command"], "mxb");
        assert_eq!(merged["theme"], "dark");
    }
}
