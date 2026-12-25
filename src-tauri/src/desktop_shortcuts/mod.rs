//! Shortcuts that the desktop runs, where Mexboard can't register its own
//! (Wayland). Depending on the desktop, Mexboard adds them to its keyboard
//! settings, asks for them through the shortcuts portal, or shows the user
//! how to add them by hand.

pub mod commands;
#[cfg(target_os = "linux")]
mod cosmic;
#[cfg(target_os = "linux")]
mod gnome;
#[cfg(target_os = "linux")]
mod key_names;
#[cfg(target_os = "linux")]
mod keys;
#[cfg(target_os = "linux")]
mod portal;
// The desktop's settings come in only on Linux. Elsewhere Mexboard
// registers its shortcuts itself.
#[cfg(target_os = "linux")]
mod setup;
#[cfg(not(target_os = "linux"))]
#[path = "setup_elsewhere.rs"]
mod setup;

use serde::Serialize;
#[cfg(target_os = "linux")]
use tauri::AppHandle;

#[cfg(target_os = "linux")]
pub use cosmic::is_cosmic_session;
pub use setup::{add, keys, keys_description, remove, setup, start};

/// How a desktop shortcut gets set up on this desktop.
// Only Linux desktops get the first three.
#[cfg_attr(not(target_os = "linux"), allow(dead_code))]
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub enum DesktopShortcutSetup {
    /// Mexboard adds it to COSMIC's keyboard settings, after the user asks.
    Cosmic,
    /// The desktop's shortcuts portal asks the user, in its own dialog.
    Portal,
    /// Mexboard adds it to GNOME's custom shortcuts (GNOME 47 and older).
    GnomeSettings,
    /// The user adds it in the desktop's settings, with the command Mexboard shows.
    ByHand,
}

/// Why a shortcut couldn't be added to the desktop's settings.
#[derive(Debug, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct AddShortcutError {
    pub message: String,
    /// The desktop shortcut that uses the keys has other keys too, so it can
    /// give these up if the user agrees.
    pub can_take_keys: bool,
}

impl From<String> for AddShortcutError {
    fn from(message: String) -> Self {
        Self {
            message,
            can_take_keys: false,
        }
    }
}

/// Asks the desktop for both shortcuts through the portal.
#[cfg(target_os = "linux")]
pub async fn bind_through_portal(app: &AppHandle) -> Result<(), String> {
    portal::bind(app).await
}

/// Opens the desktop's own page for changing the portal's shortcuts.
#[cfg(target_os = "linux")]
pub async fn configure_through_portal() -> Result<(), String> {
    portal::configure().await
}
