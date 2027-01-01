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

#[cfg_attr(not(target_os = "linux"), allow(dead_code))]
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub enum DesktopShortcutSetup {
    Cosmic,
    Portal,
    GnomeSettings,
    ByHand,
}

#[derive(Debug, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct AddShortcutError {
    pub message: String,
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

#[cfg(target_os = "linux")]
pub async fn bind_through_portal(app: &AppHandle) -> Result<(), String> {
    portal::bind(app).await
}

#[cfg(target_os = "linux")]
pub async fn configure_through_portal() -> Result<(), String> {
    portal::configure().await
}
