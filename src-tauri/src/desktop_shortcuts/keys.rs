use serde::Deserialize;

use super::key_names::{accelerator_key_name, modifier_name, xkb_key_name};

#[derive(Clone, Copy, Debug, Deserialize, PartialEq, Eq, PartialOrd, Ord)]
pub enum Modifier {
    Ctrl,
    Alt,
    Shift,
    Super,
}

#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Keys {
    pub modifiers: Vec<Modifier>,
    pub key: String,
}

impl Keys {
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

    pub fn to_display(&self) -> String {
        self.to_accelerator()
            .replace("Meta", "Super")
            .replace("Control", "Ctrl")
    }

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
