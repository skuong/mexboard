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

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Deserialize, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub enum GlobalShortcutAction {
    ToggleWindowVisibility,
    PasteHistoryInOrder,
}

impl GlobalShortcutAction {
    pub const ALL: [Self; 2] = [Self::ToggleWindowVisibility, Self::PasteHistoryInOrder];

    pub fn settings_field(self) -> &'static str {
        match self {
            Self::ToggleWindowVisibility => "toggleWindowVisibility",
            Self::PasteHistoryInOrder => "pasteHistoryInOrder",
        }
    }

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

pub const DEFAULT_PASTE_IN_ORDER_ACCELERATOR: &str = "Control+Alt+V";
