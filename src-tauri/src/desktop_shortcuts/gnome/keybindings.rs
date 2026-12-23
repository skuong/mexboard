//! GNOME's own shortcuts, so Mexboard never takes keys that one of them
//! uses. Each is a list of accelerators in one of these schemas.

use gio::prelude::*;

use super::accelerators::from_gnome;
use crate::desktop_shortcuts::keys::Keys;

const SCHEMAS: [&str; 5] = [
    "org.gnome.settings-daemon.plugins.media-keys",
    "org.gnome.shell.keybindings",
    "org.gnome.desktop.wm.keybindings",
    "org.gnome.mutter.keybindings",
    "org.gnome.mutter.wayland.keybindings",
];

/// A GNOME shortcut that uses some keys.
pub struct GnomeShortcut {
    schema: &'static str,
    name: String,
    accelerators: Vec<String>,
}

impl GnomeShortcut {
    /// The setting's name, such as `toggle-message-tray`.
    pub fn name(&self) -> &str {
        &self.name
    }

    /// Whether it keeps other keys once these are taken off it.
    pub fn has_other_keys(&self, keys: &Keys) -> bool {
        self.accelerators
            .iter()
            .any(|accelerator| !uses(accelerator, keys))
    }

    /// Takes these keys off the shortcut and leaves its other keys.
    pub fn stop_using(&self, keys: &Keys) -> Result<(), String> {
        let kept: Vec<&str> = self
            .accelerators
            .iter()
            .filter(|accelerator| !uses(accelerator, keys))
            .map(String::as_str)
            .collect();
        let settings = gio::Settings::new(self.schema);
        settings
            .set_strv(&self.name, kept.as_slice())
            .map_err(|error| format!("Can't change GNOME's {} shortcut: {error}", self.name))?;
        gio::Settings::sync();
        Ok(())
    }
}

/// The GNOME shortcut that uses these keys, if one does.
pub fn shortcut_using(keys: &Keys) -> Option<GnomeShortcut> {
    let source = gio::SettingsSchemaSource::default()?;
    SCHEMAS.into_iter().find_map(|schema_id| {
        let schema = source.lookup(schema_id, true)?;
        let settings = gio::Settings::new(schema_id);
        schema.list_keys().into_iter().find_map(|name| {
            if schema.key(&name).value_type().as_str() != "as" {
                return None;
            }
            let accelerators: Vec<String> = settings
                .strv(&name)
                .iter()
                .map(|value| value.to_string())
                .collect();
            accelerators
                .iter()
                .any(|accelerator| uses(accelerator, keys))
                .then(|| GnomeShortcut {
                    schema: schema_id,
                    name: name.to_string(),
                    accelerators,
                })
        })
    })
}

fn uses(accelerator: &str, keys: &Keys) -> bool {
    from_gnome(accelerator).is_some_and(|parsed| parsed == *keys)
}
