//! Wayland lets an app read the keyboard only while it has the keyboard focus.
//! So Mexboard shows an invisible 1×1 surface that takes the focus, reads which
//! modifiers are held from the keyboard events it then gets, and closes it once
//! they are up. The desktop then gives the focus back to the app underneath.
//!
//! This needs the layer shell, which COSMIC, KDE, sway and Hyprland offer.
//! Without it there is no way to tell, and the paste isn't held back.

mod blank_buffer;
mod focus_probe;
mod probe_state;
mod probe_surface;
mod timed_dispatch;

use std::time::Duration;

use super::KeyRelease;

pub async fn wait_until_released(timeout: Duration) -> KeyRelease {
    let watch = tauri::async_runtime::spawn_blocking(move || focus_probe::watch(timeout));
    match watch.await {
        Ok(Ok(release)) => release,
        Ok(Err(error)) => {
            log::info!("Can't see whether the shortcut keys are still held: {error}");
            KeyRelease::Released
        }
        Err(error) => {
            log::warn!("Watching the shortcut keys stopped: {error}");
            KeyRelease::Released
        }
    }
}
