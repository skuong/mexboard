//! Keys as GNOME's settings write them, such as `<Super>v` or
//! `<Primary><Alt>v`.

use crate::desktop_shortcuts::keys::{Keys, Modifier};

pub fn to_gnome(keys: &Keys) -> String {
    let modifiers: String = keys
        .modifiers
        .iter()
        .map(|modifier| match modifier {
            Modifier::Ctrl => "<Control>",
            Modifier::Alt => "<Alt>",
            Modifier::Shift => "<Shift>",
            Modifier::Super => "<Super>",
        })
        .collect();
    format!("{modifiers}{}", keys.key)
}

/// `None` for text that isn't a key combination, such as an empty binding.
pub fn from_gnome(accelerator: &str) -> Option<Keys> {
    let mut modifiers = Vec::new();
    let mut rest = accelerator.trim();
    while let Some(after_bracket) = rest.strip_prefix('<') {
        let (name, after) = after_bracket.split_once('>')?;
        modifiers.push(match name.to_ascii_lowercase().as_str() {
            "control" | "ctrl" | "primary" => Modifier::Ctrl,
            "alt" | "mod1" => Modifier::Alt,
            "shift" => Modifier::Shift,
            "super" | "mod4" | "meta" => Modifier::Super,
            _ => return None,
        });
        rest = after;
    }
    if rest.is_empty() {
        return None;
    }
    modifiers.sort();
    modifiers.dedup();
    Some(Keys {
        modifiers,
        key: rest.to_ascii_lowercase(),
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn writes_and_reads_gnome_accelerators() {
        let keys = Keys::parse("Control+Alt+V").unwrap();
        assert_eq!(to_gnome(&keys), "<Control><Alt>v");
        assert_eq!(from_gnome("<Primary><Alt>V"), Some(keys));
        assert_eq!(from_gnome("<Super>v").unwrap().to_accelerator(), "Meta+V");
    }

    #[test]
    fn ignores_text_that_is_no_shortcut() {
        assert_eq!(from_gnome(""), None);
        assert_eq!(from_gnome("<Super>"), None);
        assert_eq!(from_gnome("<Hyper>v"), None);
    }
}
