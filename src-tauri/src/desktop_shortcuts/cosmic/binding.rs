//! One key combination in COSMIC's shortcuts config (`Binding` in
//! cosmic-settings-daemon).

use serde::Deserialize;

use crate::desktop_shortcuts::keys::{Keys, Modifier};

#[derive(Clone, Debug, Default, Deserialize, PartialEq, Eq)]
pub struct Binding {
    #[serde(default)]
    pub modifiers: Vec<Modifier>,
    /// An xkb key name, such as `v` or `space`. COSMIC writes it as a plain
    /// string, not `Some("v")`.
    #[serde(default, deserialize_with = "plain_string")]
    pub key: Option<String>,
    #[serde(default)]
    pub keycode: Option<u32>,
    /// The name COSMIC Settings shows for a custom shortcut.
    #[serde(default)]
    pub description: Option<String>,
}

impl Binding {
    pub fn new(keys: &Keys, description: &str) -> Self {
        Self {
            modifiers: keys.modifiers.clone(),
            key: Some(keys.key.clone()),
            keycode: None,
            description: Some(description.to_string()),
        }
    }

    /// Whether pressing one would also trigger the other.
    pub fn has_same_keys(&self, other: &Self) -> bool {
        let mut own = self.modifiers.clone();
        let mut others = other.modifiers.clone();
        own.sort();
        others.sort();
        let same_key = match (&self.key, &other.key) {
            (Some(key), Some(other_key)) => key.eq_ignore_ascii_case(other_key),
            (None, None) => self.keycode == other.keycode,
            _ => false,
        };
        own == others && same_key
    }

    /// The keys in Mexboard's way of writing them, such as `Meta+V`.
    pub fn to_accelerator(&self) -> Option<String> {
        let mut modifiers = self.modifiers.clone();
        modifiers.sort();
        modifiers.dedup();
        let key = self.key.clone()?;
        Some(Keys { modifiers, key }.to_accelerator())
    }

    /// The binding in COSMIC's RON format.
    pub fn to_ron(&self) -> String {
        let modifiers: Vec<&str> = self.modifiers.iter().map(|m| ron_name(*m)).collect();
        let mut fields = vec![format!("modifiers: [{}]", modifiers.join(", "))];
        if let Some(key) = &self.key {
            fields.push(format!("key: {}", ron_string(key)));
        }
        if let Some(description) = &self.description {
            fields.push(format!("description: Some({})", ron_string(description)));
        }
        format!("({})", fields.join(", "))
    }
}

fn ron_name(modifier: Modifier) -> &'static str {
    match modifier {
        Modifier::Ctrl => "Ctrl",
        Modifier::Alt => "Alt",
        Modifier::Shift => "Shift",
        Modifier::Super => "Super",
    }
}

fn plain_string<'de, D: serde::Deserializer<'de>>(
    deserializer: D,
) -> Result<Option<String>, D::Error> {
    String::deserialize(deserializer).map(Some)
}

fn ron_string(text: &str) -> String {
    ron::to_string(text).expect("a string always converts to RON")
}

#[cfg(test)]
#[path = "binding_tests.rs"]
mod tests;
