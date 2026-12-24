//! Shortcuts in COSMIC's own keyboard settings, which run Mexboard's
//! commands. COSMIC has no shortcuts portal, but it reloads this config as
//! soon as it changes, so a shortcut Mexboard adds works at once.

mod binding;
mod config_files;
mod raw_entries;
mod shortcuts_file;

use tauri::AppHandle;

use super::keys::Keys;
use binding::Binding;
use shortcuts_file::ShortcutsFile;

/// Whether this session runs the COSMIC desktop.
pub fn is_cosmic_session() -> bool {
    std::env::var("XDG_CURRENT_DESKTOP").is_ok_and(|desktops| {
        desktops
            .split(':')
            .any(|desktop| desktop.eq_ignore_ascii_case("COSMIC"))
    })
}

/// The keys of the custom shortcut that runs `mexboard <subcommand>`, if any.
pub fn keys_for(subcommand: &str) -> Option<String> {
    let custom = config_files::read_custom().ok()?;
    let entry = custom
        .entries()
        .find(|entry| entry.runs_mexboard(subcommand))?;
    entry.binding.to_accelerator()
}

/// Adds a custom shortcut that runs `command`, replacing one that already
/// runs `mexboard <subcommand>`. Refuses keys another shortcut uses, since
/// a custom shortcut would quietly take them over.
pub fn add(
    app: &AppHandle,
    accelerator: &str,
    name: &str,
    command: &str,
    subcommand: &str,
) -> Result<(), String> {
    let keys = Keys::parse(accelerator)?;
    let binding = Binding::new(&keys, name);
    let custom = config_files::read_custom()?;
    let defaults = config_files::read_defaults();
    let mut taken_by = shortcut_using(&binding, &custom, subcommand);
    if !custom.disables(&binding) {
        taken_by = taken_by.or_else(|| shortcut_using(&binding, &defaults, subcommand));
    }
    if let Some(other) = taken_by {
        return Err(format!(
            "{} is already COSMIC's shortcut for {other}. Pick other keys, or change that shortcut in COSMIC Settings",
            keys.to_display()
        ));
    }
    let updated = custom
        .without_disabled(&binding)
        .with_spawn(&binding, command, subcommand);
    config_files::write_custom(app, &updated)
}

pub fn remove(app: &AppHandle, subcommand: &str) -> Result<(), String> {
    let custom = config_files::read_custom()?;
    config_files::write_custom(app, &custom.without_mexboard(subcommand))
}

/// What the shortcut that already uses these keys is called, if one does.
fn shortcut_using(binding: &Binding, file: &ShortcutsFile, subcommand: &str) -> Option<String> {
    let entry = file
        .entries()
        .filter(|entry| !entry.runs_mexboard(subcommand) && !entry.is_disabled())
        .find(|entry| entry.binding.has_same_keys(binding))?;
    let name = entry.binding.description.clone();
    Some(
        name.or_else(|| entry.spawned_command())
            .unwrap_or_else(|| "a desktop action".into()),
    )
}
