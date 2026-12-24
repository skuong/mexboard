//! GNOME's custom shortcuts, for GNOME 47 and older (such as Ubuntu 24.04),
//! which have no shortcuts portal. GNOME applies a change at once and shows
//! the shortcut in Settings > Keyboard, where the user can edit it.

mod accelerators;
mod custom_shortcuts;
mod keybindings;

use accelerators::{from_gnome, to_gnome};
use custom_shortcuts::CustomShortcut;

use super::keys::Keys;
use super::AddShortcutError;

pub fn is_gnome_session() -> bool {
    std::env::var("XDG_CURRENT_DESKTOP").is_ok_and(|desktops| {
        desktops
            .split(':')
            .any(|desktop| desktop.eq_ignore_ascii_case("GNOME"))
    })
}

pub fn custom_shortcuts_are_available() -> bool {
    custom_shortcuts::are_available()
}

/// The keys of Mexboard's custom shortcut for `subcommand`, if GNOME has one.
pub fn keys_for(subcommand: &str) -> Option<String> {
    let path = custom_shortcuts::mexboard_path(subcommand);
    let (_, shortcut) = custom_shortcuts::all()
        .into_iter()
        .find(|(listed, _)| *listed == path)?;
    from_gnome(&shortcut.binding).map(|keys| keys.to_accelerator())
}

/// Adds or updates Mexboard's custom shortcut. With `take_keys`, a GNOME
/// shortcut that also uses the keys gives them up, but only if it has other
/// keys left, such as Super+M for the notification list.
pub fn add(
    accelerator: &str,
    name: &str,
    command: &str,
    subcommand: &str,
    take_keys: bool,
) -> Result<(), AddShortcutError> {
    let keys = Keys::parse(accelerator)?;
    let path = custom_shortcuts::mexboard_path(subcommand);
    if let Some((_, other)) = custom_shortcuts::all()
        .into_iter()
        .find(|(listed, shortcut)| {
            *listed != path && from_gnome(&shortcut.binding) == Some(keys.clone())
        })
    {
        let message = format!(
            "{} is already your \"{}\" shortcut",
            keys.to_display(),
            other.name
        );
        return Err(message.into());
    }
    if let Some(gnome_shortcut) = keybindings::shortcut_using(&keys) {
        let can_take_keys = gnome_shortcut.has_other_keys(&keys);
        if !(take_keys && can_take_keys) {
            return Err(AddShortcutError {
                message: format!(
                    "{} is GNOME's shortcut for {}",
                    keys.to_display(),
                    describe(gnome_shortcut.name())
                ),
                can_take_keys,
            });
        }
        gnome_shortcut.stop_using(&keys)?;
    }
    let shortcut = CustomShortcut {
        name: name.to_string(),
        command: command.to_string(),
        binding: to_gnome(&keys),
    };
    custom_shortcuts::write(&path, &shortcut).map_err(AddShortcutError::from)
}

pub fn remove(subcommand: &str) -> Result<(), String> {
    custom_shortcuts::remove(&custom_shortcuts::mexboard_path(subcommand))
}

/// GNOME's setting names in words, such as "toggle message tray".
fn describe(setting: &str) -> String {
    match setting {
        "toggle-message-tray" => "the notification list".to_string(),
        other => format!("\"{}\"", other.replace('-', " ")),
    }
}
