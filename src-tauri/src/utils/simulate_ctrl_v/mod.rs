//! Pressing Ctrl+V (Cmd+V on macOS) in the focused app, to paste what Mexboard
//! just put on the clipboard.
//!
//! On COSMIC the keys go through the compositor's virtual keyboard as real key
//! presses (see `virtual_keyboard`). Everywhere else enigo sends them.

mod enigo_keys;
#[cfg(target_os = "linux")]
mod virtual_keyboard;

use std::time::Duration;
use tokio::time::sleep;

/// Gives the app underneath time to take focus after Mexboard hides.
pub const FOCUS_DELAY: Duration = Duration::from_millis(150);

/// Presses Ctrl+V in the focused app, after Mexboard hid.
pub async fn simulate_ctrl_v() -> Result<(), String> {
    simulate_ctrl_v_after(FOCUS_DELAY).await
}

/// Presses Ctrl+V in the focused app after `delay`.
pub async fn simulate_ctrl_v_after(delay: Duration) -> Result<(), String> {
    sleep(delay).await;
    #[cfg(target_os = "linux")]
    if is_cosmic_on_wayland() {
        return press_with_virtual_keyboard().await;
    }
    enigo_keys::press_ctrl_v().await
}

#[cfg(target_os = "linux")]
fn is_cosmic_on_wayland() -> bool {
    std::env::var_os("WAYLAND_DISPLAY").is_some() && crate::desktop_shortcuts::is_cosmic_session()
}

#[cfg(target_os = "linux")]
async fn press_with_virtual_keyboard() -> Result<(), String> {
    use virtual_keyboard::Unavailable;

    let press = tauri::async_runtime::spawn_blocking(virtual_keyboard::press_ctrl_v);
    match press.await.map_err(|error| error.to_string())? {
        Ok(()) => Ok(()),
        Err(Unavailable::NotOffered) => {
            log::warn!("COSMIC offers no virtual keyboard, so enigo sends the paste keys");
            enigo_keys::press_ctrl_v().await
        }
        Err(Unavailable::SeatKeymapRefused) => {
            Err("the desktop refused the virtual keyboard's keymap".into())
        }
        Err(Unavailable::Failed(error)) => Err(error),
    }
}
