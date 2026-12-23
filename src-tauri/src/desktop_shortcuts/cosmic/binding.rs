//! One key combination in COSMIC's shortcuts config (`Binding` in
//! cosmic-settings-daemon), and how it maps to Mexboard's own way of
//! writing keys, such as `Meta+V`.

use serde::Deserialize;

use super::key_names::{accelerator_key_name, modifier_name, modifier_ron_name, xkb_key_name};

#[derive(Clone, Copy, Debug, Deserialize, PartialEq, Eq, PartialOrd, Ord)]
pub enum Modifier {
    Ctrl,
    Alt,
    Shift,
    Super,
}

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
    /// From keys written the way Mexboard's settings write them, such as
    /// `Meta+V` or `Control+Alt+V`.
    pub fn from_accelerator(accelerator: &str, description: &str) -> Result<Self, String> {
        let mut modifiers = Vec::new();
        let mut key = None;
        for part in accelerator.split('+').map(str::trim) {
            match part {
                "Meta" | "Super" => modifiers.push(Modifier::Super),
                "Control" | "Ctrl" | "Mod" | "CmdOrCtrl" => modifiers.push(Modifier::Ctrl),
                "Alt" => modifiers.push(Modifier::Alt),
                "Shift" => modifiers.push(Modifier::Shift),
                other => key = Some(xkb_key_name(other)?),
            }
        }
        let key = key.ok_or_else(|| format!("{accelerator} has no key besides modifiers"))?;
        if modifiers
            .iter()
            .all(|modifier| *modifier == Modifier::Shift)
        {
            // Shift alone would take a capital letter from typing.
            return Err(format!(
                "{accelerator} needs Super, Ctrl or Alt with the key"
            ));
        }
        modifiers.sort();
        modifiers.dedup();
        Ok(Self {
            modifiers,
            key: Some(key),
            keycode: None,
            description: Some(description.to_string()),
        })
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
        let key = self.key.as_deref()?;
        let mut parts: Vec<String> = self
            .modifiers
            .iter()
            .map(|m| modifier_name(*m).to_string())
            .collect();
        parts.push(accelerator_key_name(key));
        Some(parts.join("+"))
    }

    /// The binding in COSMIC's RON format.
    pub fn to_ron(&self) -> String {
        let modifiers: Vec<&str> = self
            .modifiers
            .iter()
            .map(|m| modifier_ron_name(*m))
            .collect();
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
