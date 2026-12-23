//! System-wide shortcuts. Mexboard registers them itself on Windows, macOS
//! and X11. Wayland doesn't let apps do that, so there the desktop's own
//! keyboard settings run `mexboard show` or `mexboard paste-next` instead.

mod hints;
pub mod press_check;
pub mod presses;
mod registration;
pub mod status;

pub use hints::{CONFLICT_HINT, WAYLAND_HINT};
pub use registration::{
    apply, handle, is_registered, load_accelerator, register, RegisteredShortcuts,
};

use serde::{Deserialize, Serialize};

/// What a system-wide shortcut does.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Deserialize, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub enum GlobalShortcutAction {
    /// Shows Mexboard, or hides it when it's showing.
    ToggleWindowVisibility,
    /// Pastes the next older history item, starting from the newest.
    PasteHistoryInOrder,
}

impl GlobalShortcutAction {
    pub const ALL: [Self; 2] = [Self::ToggleWindowVisibility, Self::PasteHistoryInOrder];

    /// The settings field that holds the shortcut, shared with the frontend.
    pub fn settings_field(self) -> &'static str {
        match self {
            Self::ToggleWindowVisibility => "toggleWindowVisibility",
            Self::PasteHistoryInOrder => "pasteHistoryInOrder",
        }
    }

    /// The `mexboard` subcommand a desktop's shortcut runs for the action.
    pub fn subcommand(self) -> &'static str {
        match self {
            Self::ToggleWindowVisibility => "show",
            Self::PasteHistoryInOrder => "paste-next",
        }
    }

    pub fn default_accelerator(self) -> &'static str {
        match self {
            Self::ToggleWindowVisibility => DEFAULT_TOGGLE_ACCELERATOR,
            Self::PasteHistoryInOrder => DEFAULT_PASTE_IN_ORDER_ACCELERATOR,
        }
    }
}

#[cfg(target_os = "macos")]
pub const DEFAULT_TOGGLE_ACCELERATOR: &str = "Shift+Meta+V";

#[cfg(target_os = "windows")]
pub const DEFAULT_TOGGLE_ACCELERATOR: &str = "Alt+Meta+V";

#[cfg(not(any(target_os = "macos", target_os = "windows")))]
pub const DEFAULT_TOGGLE_ACCELERATOR: &str = "Meta+V";

/// Control+Option+V on macOS: Cmd+Option+V moves files in Finder and
/// Cmd+Shift+V is "paste without formatting" in many apps.
pub const DEFAULT_PASTE_IN_ORDER_ACCELERATOR: &str = "Control+Alt+V";
