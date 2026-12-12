use enigo::{Direction, Enigo, Key, Keyboard, Settings};
use std::time::Duration;
use tokio::time::sleep;

#[cfg(target_os = "macos")]
const PASTE_MODIFIER: Key = Key::Meta;
#[cfg(not(target_os = "macos"))]
const PASTE_MODIFIER: Key = Key::Control;

/// Gives the app underneath time to take focus after Mexboard hides.
pub const FOCUS_DELAY: Duration = Duration::from_millis(150);
const KEY_DELAY: Duration = Duration::from_millis(20);

/// Presses Ctrl+V (Cmd+V on macOS) in the focused app, after Mexboard hid.
pub async fn simulate_ctrl_v() -> Result<(), String> {
    simulate_ctrl_v_after(FOCUS_DELAY).await
}

/// Connects to the system's input.
///
/// On Linux, enigo sends every key through each backend that connected. In a
/// Wayland session with XWayland both Wayland and X11 connect, so Ctrl+V lands
/// twice (fixed for Wayland in October, back once X11 pasting was added). So
/// in a Wayland session only Wayland is used, and X11 only when the compositor
/// has no virtual keyboard.
fn new_keyboard() -> Result<Enigo, String> {
    #[cfg(target_os = "linux")]
    if std::env::var_os("WAYLAND_DISPLAY").is_some() {
        // An empty display name is malformed, so the X11 connection fails at
        // once without touching the network, and only Wayland is left.
        let wayland_only = Settings {
            x11_display: Some(String::new()),
            ..Settings::default()
        };
        match Enigo::new(&wayland_only) {
            Ok(keyboard) => return Ok(keyboard),
            Err(error) => log::warn!("Wayland input unavailable, falling back to X11: {error}"),
        }
    }

    Enigo::new(&Settings::default()).map_err(|error| error.to_string())
}

/// Presses Ctrl+V (Cmd+V on macOS) in the focused app after `delay`.
pub async fn simulate_ctrl_v_after(delay: Duration) -> Result<(), String> {
    let mut keyboard = new_keyboard()?;

    sleep(delay).await;
    keyboard
        .key(PASTE_MODIFIER, Direction::Press)
        .map_err(|error| error.to_string())?;

    // Once the modifier is down it must be released, even if pressing V
    // failed, or it stays stuck for the rest of the session.
    sleep(KEY_DELAY).await;
    let v_key_result = keyboard.key(Key::Unicode('v'), Direction::Click);
    sleep(KEY_DELAY).await;
    let modifier_release_result = keyboard.key(PASTE_MODIFIER, Direction::Release);

    v_key_result
        .and(modifier_release_result)
        .map_err(|error| error.to_string())
}
