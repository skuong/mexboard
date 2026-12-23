//! A key combination in Mexboard's way of writing it, such as `Meta+V`,
//! parsed so each desktop's settings can write it their own way.

use serde::Deserialize;

use super::key_names::{accelerator_key_name, modifier_name, xkb_key_name};

/// Named as COSMIC's RON writes them.
#[derive(Clone, Copy, Debug, Deserialize, PartialEq, Eq, PartialOrd, Ord)]
pub enum Modifier {
    Ctrl,
    Alt,
    Shift,
    Super,
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Keys {
    /// Sorted, each once.
    pub modifiers: Vec<Modifier>,
    /// An xkb key name, such as `v` or `space`.
    pub key: String,
}

impl Keys {
    /// From keys such as `Meta+V` or `Control+Alt+V`. A shortcut needs
    /// Super, Ctrl or Alt, so it never takes a letter from typing.
    pub fn parse(accelerator: &str) -> Result<Self, String> {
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
            return Err(format!(
                "{accelerator} needs Super, Ctrl or Alt with the key"
            ));
        }
        modifiers.sort();
        modifiers.dedup();
        Ok(Self { modifiers, key })
    }

    /// As people read keys on Linux, such as `Super+V` or `Ctrl+Alt+V`.
    pub fn to_display(&self) -> String {
        self.to_accelerator()
            .replace("Meta", "Super")
            .replace("Control", "Ctrl")
    }

    /// Back in Mexboard's way of writing keys.
    pub fn to_accelerator(&self) -> String {
        let mut parts: Vec<String> = self
            .modifiers
            .iter()
            .map(|modifier| modifier_name(*modifier).to_string())
            .collect();
        parts.push(accelerator_key_name(&self.key));
        parts.join("+")
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reads_and_writes_mexboard_keys() {
        let keys = Keys::parse("Alt+Control+V").unwrap();
        assert_eq!(keys.modifiers, vec![Modifier::Ctrl, Modifier::Alt]);
        assert_eq!(keys.key, "v");
        assert_eq!(keys.to_accelerator(), "Control+Alt+V");
        assert_eq!(keys.to_display(), "Ctrl+Alt+V");
    }

    #[test]
    fn refuses_keys_that_would_take_typing() {
        assert!(Keys::parse("V").is_err());
        assert!(Keys::parse("Shift+V").is_err());
        assert!(Keys::parse("Meta+Backquote").is_err());
    }
}
