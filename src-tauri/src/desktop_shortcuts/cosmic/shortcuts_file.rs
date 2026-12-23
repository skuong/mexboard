//! COSMIC's shortcuts config: a RON map from a key binding to an action, such
//! as `(modifiers: [Super], key: "v"): Spawn("mexboard show")`. Each entry is
//! kept as the text it was written in, so writing the map back changes only
//! Mexboard's own entries.

use serde::Deserialize;

use super::binding::Binding;
use super::raw_entries::RawEntries;

pub struct ShortcutsFile {
    entries: Vec<Entry>,
}

pub struct Entry {
    binding_text: String,
    action_text: String,
    pub binding: Binding,
}

impl ShortcutsFile {
    /// An empty file has no shortcuts. Anything else must be a map COSMIC reads.
    pub fn parse(text: &str) -> Result<Self, String> {
        if text.trim().is_empty() {
            return Ok(Self {
                entries: Vec::new(),
            });
        }
        let raw: RawEntries = ron::from_str(text).map_err(|error| error.to_string())?;
        let entries = raw
            .0
            .into_iter()
            .map(|(binding, action)| {
                let binding_text = binding.get_ron().trim().to_string();
                let parsed = ron::from_str(&binding_text).map_err(|error| error.to_string())?;
                Ok(Entry {
                    binding_text,
                    action_text: action.get_ron().trim().to_string(),
                    binding: parsed,
                })
            })
            .collect::<Result<_, String>>()?;
        Ok(Self { entries })
    }

    pub fn entries(&self) -> impl Iterator<Item = &Entry> {
        self.entries.iter()
    }

    /// Adds a shortcut that runs `command`, in place of any shortcut that
    /// already runs `mexboard <subcommand>`.
    pub fn with_spawn(mut self, binding: &Binding, command: &str, subcommand: &str) -> Self {
        self = self.without_mexboard(subcommand);
        self.entries.push(Entry {
            binding_text: binding.to_ron(),
            action_text: format!("Spawn({})", ron_string(command)),
            binding: binding.clone(),
        });
        self
    }

    pub fn without_mexboard(mut self, subcommand: &str) -> Self {
        self.entries
            .retain(|entry| !entry.runs_mexboard(subcommand));
        self
    }

    /// Takes out entries that switch off a default shortcut on `binding`'s
    /// keys, so the keys appear only once.
    pub fn without_disabled(mut self, binding: &Binding) -> Self {
        self.entries
            .retain(|entry| !(entry.is_disabled() && entry.binding.has_same_keys(binding)));
        self
    }

    /// Whether these keys are switched off, which frees a default shortcut's keys.
    pub fn disables(&self, binding: &Binding) -> bool {
        self.entries
            .iter()
            .any(|entry| entry.is_disabled() && entry.binding.has_same_keys(binding))
    }

    pub fn to_ron(&self) -> String {
        let lines: String = self
            .entries
            .iter()
            .map(|entry| format!("    {}: {},\n", entry.binding_text, entry.action_text))
            .collect();
        format!("{{\n{lines}}}\n")
    }
}

impl Entry {
    /// `Disable` switches off the default shortcut with the same keys.
    pub fn is_disabled(&self) -> bool {
        self.action_text == "Disable"
    }

    /// The command a `Spawn` action runs. COSMIC's other actions run none.
    pub fn spawned_command(&self) -> Option<String> {
        #[derive(Deserialize)]
        enum Action {
            Spawn(String),
        }
        let Action::Spawn(command) = ron::from_str(&self.action_text).ok()?;
        Some(command)
    }

    /// Whether the entry runs `mexboard <subcommand>`, whoever added it.
    pub fn runs_mexboard(&self, subcommand: &str) -> bool {
        self.spawned_command()
            .is_some_and(|command| is_mexboard_command(&command, subcommand))
    }
}

/// `mexboard show --tab=clipboards`, `/usr/bin/mexboard show` and
/// `'/home/me/Mexboard_1.43.0.AppImage' show` all count.
fn is_mexboard_command(command: &str, subcommand: &str) -> bool {
    let mut words = command.split_whitespace();
    let program = words.next().unwrap_or_default().trim_matches(['\'', '"']);
    let file_name = program.rsplit('/').next().unwrap_or(program);
    file_name.to_ascii_lowercase().starts_with("mexboard") && words.next() == Some(subcommand)
}

fn ron_string(text: &str) -> String {
    ron::to_string(text).expect("a string always converts to RON")
}

#[cfg(test)]
#[path = "shortcuts_file_tests.rs"]
mod tests;
