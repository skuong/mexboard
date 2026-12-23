//! While the first-run setup waits for a press, the show-or-hide shortcut
//! only shows Mexboard. Otherwise the press meant to prove the shortcut
//! works would hide the setup, or on X11, where the key grab takes focus
//! and hides the window, keep it hidden.

use std::sync::atomic::{AtomicBool, Ordering};

static IS_CHECKING: AtomicBool = AtomicBool::new(false);

pub fn is_checking() -> bool {
    IS_CHECKING.load(Ordering::Relaxed)
}

/// Starts or ends the check, from the first-run setup.
#[tauri::command]
#[specta::specta]
pub fn set_shortcut_press_check(is_checking: bool) {
    IS_CHECKING.store(is_checking, Ordering::Relaxed);
}
