//! Key names in xkb, as COSMIC and GNOME write them, and in the browser's
//! `KeyboardEvent.key` style that Mexboard's settings use.

use super::keys::Modifier;

/// Letters are lower case in xkb (`V` is Shift+v). Named keys follow
/// the browser's names that Mexboard's settings use.
pub fn xkb_key_name(key: &str) -> Result<String, String> {
    let name = match key {
        "Space" => "space",
        "Enter" => "Return",
        "Escape" => "Escape",
        "Tab" => "Tab",
        "ArrowUp" => "Up",
        "ArrowDown" => "Down",
        "ArrowLeft" => "Left",
        "ArrowRight" => "Right",
        _ if key.len() == 1 && key.chars().all(|c| c.is_ascii_alphanumeric()) => {
            return Ok(key.to_ascii_lowercase())
        }
        _ if is_function_key(key) => key,
        _ => return Err(format!("{key} can't be used in a desktop shortcut")),
    };
    Ok(name.to_string())
}

pub fn accelerator_key_name(key: &str) -> String {
    match key {
        "space" => "Space".into(),
        "Return" => "Enter".into(),
        "Up" | "Down" | "Left" | "Right" => format!("Arrow{key}"),
        _ if key.len() == 1 => key.to_ascii_uppercase(),
        _ => key.to_string(),
    }
}

fn is_function_key(key: &str) -> bool {
    key.strip_prefix('F')
        .and_then(|number| number.parse::<u8>().ok())
        .is_some_and(|number| (1..=24).contains(&number))
}

/// As Mexboard's settings write it.
pub fn modifier_name(modifier: Modifier) -> &'static str {
    match modifier {
        Modifier::Ctrl => "Control",
        Modifier::Alt => "Alt",
        Modifier::Shift => "Shift",
        Modifier::Super => "Meta",
    }
}
