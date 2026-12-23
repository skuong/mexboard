//! GNOME's custom shortcuts: a list of settings paths, each with a name,
//! a command and a binding. GNOME Settings shows and edits the same list.

use gio::prelude::*;

const MEDIA_KEYS: &str = "org.gnome.settings-daemon.plugins.media-keys";
const CUSTOM_SHORTCUT: &str = "org.gnome.settings-daemon.plugins.media-keys.custom-keybinding";
const LIST_KEY: &str = "custom-keybindings";
const PATH_PREFIX: &str = "/org/gnome/settings-daemon/plugins/media-keys/custom-keybindings/";

pub struct CustomShortcut {
    pub name: String,
    pub command: String,
    pub binding: String,
}

pub fn are_available() -> bool {
    gio::SettingsSchemaSource::default().is_some_and(|source| {
        source.lookup(MEDIA_KEYS, true).is_some() && source.lookup(CUSTOM_SHORTCUT, true).is_some()
    })
}

/// Every custom shortcut, with the settings path that holds it.
pub fn all() -> Vec<(String, CustomShortcut)> {
    let list = gio::Settings::new(MEDIA_KEYS).strv(LIST_KEY);
    list.iter()
        .map(|path| (path.to_string(), read(path.as_str())))
        .collect()
}

/// Mexboard's own entry for a subcommand, such as `.../mexboard-show/`.
pub fn mexboard_path(subcommand: &str) -> String {
    format!("{PATH_PREFIX}mexboard-{subcommand}/")
}

/// Writes the shortcut at `path` and adds the path to GNOME's list.
pub fn write(path: &str, shortcut: &CustomShortcut) -> Result<(), String> {
    let settings = gio::Settings::with_path(CUSTOM_SHORTCUT, path);
    let fields = [
        ("name", &shortcut.name),
        ("command", &shortcut.command),
        ("binding", &shortcut.binding),
    ];
    for (key, value) in fields {
        settings.set_string(key, value).map_err(write_error)?;
    }
    let media_keys = gio::Settings::new(MEDIA_KEYS);
    let mut list: Vec<String> = media_keys
        .strv(LIST_KEY)
        .iter()
        .map(|p| p.to_string())
        .collect();
    if !list.iter().any(|listed| listed == path) {
        list.push(path.to_string());
        let list: Vec<&str> = list.iter().map(String::as_str).collect();
        media_keys
            .set_strv(LIST_KEY, list.as_slice())
            .map_err(write_error)?;
    }
    gio::Settings::sync();
    Ok(())
}

/// Takes the path out of GNOME's list and clears what it held.
pub fn remove(path: &str) -> Result<(), String> {
    let media_keys = gio::Settings::new(MEDIA_KEYS);
    let kept: Vec<String> = media_keys
        .strv(LIST_KEY)
        .iter()
        .map(|listed| listed.to_string())
        .filter(|listed| listed != path)
        .collect();
    let kept: Vec<&str> = kept.iter().map(String::as_str).collect();
    media_keys
        .set_strv(LIST_KEY, kept.as_slice())
        .map_err(write_error)?;
    let settings = gio::Settings::with_path(CUSTOM_SHORTCUT, path);
    for key in ["name", "command", "binding"] {
        settings.reset(key);
    }
    gio::Settings::sync();
    Ok(())
}

fn read(path: &str) -> CustomShortcut {
    let settings = gio::Settings::with_path(CUSTOM_SHORTCUT, path);
    CustomShortcut {
        name: settings.string("name").to_string(),
        command: settings.string("command").to_string(),
        binding: settings.string("binding").to_string(),
    }
}

fn write_error(error: gio::glib::BoolError) -> String {
    format!("Can't change GNOME's custom shortcuts: {error}")
}
