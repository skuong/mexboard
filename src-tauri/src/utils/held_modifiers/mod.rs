//! Waiting for the user to let go of Ctrl, Alt, Shift and Super.
//!
//! Mexboard pastes by sending Ctrl+V (Cmd+V on macOS). If the user is still
//! holding the shortcut's modifiers, Windows, X11 and COSMIC add them to those
//! keys, so the app underneath gets Ctrl+Alt+V instead of Ctrl+V, and the
//! shortcut can even fire again. On those systems Mexboard waits until the
//! modifiers are up. macOS needs no wait: enigo sends its events with their
//! own modifier flags, independent of the keys held.

mod polling;
#[cfg(target_os = "linux")]
mod wayland;
#[cfg(target_os = "windows")]
mod windows_reader;
#[cfg(target_os = "linux")]
mod x11_reader;

use std::time::Duration;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum KeyRelease {
    /// The modifiers are up, or there is no way to tell.
    Released,
    /// The modifiers are up. Mexboard took the keyboard focus for a moment to
    /// see them, so the app underneath needs a moment to get it back.
    ReleasedAfterTakingFocus,
    /// The modifiers were still held when the time ran out.
    StillHeld,
}

/// Waits until no modifier key is held, for at most `timeout`.
pub async fn wait_until_released(timeout: Duration) -> KeyRelease {
    #[cfg(target_os = "linux")]
    if std::env::var_os("WAYLAND_DISPLAY").is_some() {
        return wayland::wait_until_released(timeout).await;
    }
    polling::wait_until_released(timeout).await
}
