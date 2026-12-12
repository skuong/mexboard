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

/// Presses Ctrl+V (Cmd+V on macOS) in the focused app after `delay`.
pub async fn simulate_ctrl_v_after(delay: Duration) -> Result<(), String> {
    let mut keyboard = Enigo::new(&Settings::default()).map_err(|error| error.to_string())?;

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
