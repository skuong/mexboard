//! How results are printed: aligned text in a terminal, tab-separated lines
//! in a pipe, and JSON with `--json`. Data goes to stdout, the rest to stderr.

pub mod style;
pub mod table;
pub mod time;

use std::io::IsTerminal;

use serde::Serialize;
use serde_json::{json, Value};

use crate::args::GlobalOptions;
use crate::error::CliError;
use style::Style;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Format {
    /// Aligned tables and relative times, for a person at a terminal.
    Human,
    /// Tab-separated lines with no header, for a pipe.
    Plain,
    Json,
}

pub struct Output {
    pub format: Format,
    pub style: Style,
    quiet: bool,
}

/// A value's name as it appears in JSON, such as `fade` for a transition.
pub fn serde_name(value: &impl Serialize) -> String {
    match serde_json::to_value(value) {
        Ok(Value::String(name)) => name,
        _ => String::new(),
    }
}

impl Output {
    pub fn new(options: &GlobalOptions) -> Self {
        let format = if options.json {
            Format::Json
        } else if std::io::stdout().is_terminal() {
            Format::Human
        } else {
            Format::Plain
        };
        let wants_color = !options.no_color && std::env::var_os("NO_COLOR").is_none();
        Self {
            format,
            style: Style::new(wants_color && std::io::stderr().is_terminal()),
            quiet: options.quiet,
        }
    }

    pub fn is_json(&self) -> bool {
        self.format == Format::Json
    }

    /// Prints a result as JSON, named by `schema` such as `mexboard.clip.list/v1`.
    pub fn print_json(&self, schema: &str, value: &impl Serialize) {
        let value = serde_json::to_value(value).unwrap_or(Value::Null);
        let document = match value {
            Value::Object(mut fields) => {
                let mut named = serde_json::Map::new();
                named.insert("schema".to_string(), json!(schema));
                named.append(&mut fields);
                Value::Object(named)
            }
            other => json!({ "schema": schema, "data": other }),
        };
        println!(
            "{}",
            serde_json::to_string_pretty(&document).unwrap_or_default()
        );
    }

    /// A confirmation such as "Copied clip 412", on stderr. Left out with
    /// `--quiet` and `--json`.
    pub fn note(&self, message: &str) {
        if !self.quiet && !self.is_json() {
            eprintln!("{message}");
        }
    }

    pub fn print_error(&self, error: &CliError) {
        if self.is_json() {
            eprintln!(
                "{}",
                serde_json::to_string_pretty(&error.to_json()).unwrap_or_default()
            );
            return;
        }
        eprintln!("{} {}", self.style.red("Error:"), error.message);
        if let Some(hint) = &error.hint {
            eprintln!("{hint}");
        }
        eprintln!("{}", self.style.dim(&error.code.docs_url()));
    }
}
