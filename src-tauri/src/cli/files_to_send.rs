//! The files named by `mexboard send`, as absolute paths.

use std::path::Path;

use serde_json::Value;
use tauri_plugin_cli::SubcommandMatches;

/// Matches the `send` subcommand's argument in tauri.conf.json.
const FILES_ARGUMENT: &str = "files";

/// The files given to `mexboard send`. A relative path is taken from the
/// folder `mexboard send` ran in, as a shell would.
pub fn files_to_send(send: &SubcommandMatches, cwd: &Path) -> Vec<String> {
    let Some(argument) = send.matches.args.get(FILES_ARGUMENT) else {
        return Vec::new();
    };
    let paths = match &argument.value {
        Value::Array(values) => values.iter().filter_map(Value::as_str).collect(),
        Value::String(path) => vec![path.as_str()],
        _ => Vec::new(),
    };
    paths
        .into_iter()
        .map(|path| cwd.join(path).to_string_lossy().into_owned())
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;
    use tauri_plugin_cli::{ArgData, Matches};

    fn send_with(value: Value) -> SubcommandMatches {
        let mut files = ArgData::default();
        files.value = value;
        let mut matches = Matches::default();
        matches.args.insert(FILES_ARGUMENT.to_string(), files);
        let mut send = SubcommandMatches::default();
        send.name = "send".to_string();
        send.matches = matches;
        send
    }

    #[test]
    fn keeps_absolute_paths_and_resolves_relative_ones() {
        let send = send_with(serde_json::json!(["/home/me/a.png", "notes/b.txt"]));
        assert_eq!(
            files_to_send(&send, Path::new("/home/me")),
            vec!["/home/me/a.png", "/home/me/notes/b.txt"]
        );
    }

    #[test]
    fn has_no_files_when_none_were_named() {
        let send = send_with(Value::Null);
        assert!(files_to_send(&send, Path::new("/")).is_empty());
    }
}
