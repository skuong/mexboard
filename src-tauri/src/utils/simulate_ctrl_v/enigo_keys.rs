use enigo::{Direction, Enigo, Key, Keyboard, Settings};
use std::time::Duration;
use tokio::time::sleep;

#[cfg(target_os = "macos")]
const PASTE_MODIFIER: Key = Key::Meta;
#[cfg(not(target_os = "macos"))]
const PASTE_MODIFIER: Key = Key::Control;

#[cfg(target_os = "linux")]
const DISPLAY_NAME_X11_REFUSES: &str = "";

const KEY_DELAY: Duration = Duration::from_millis(20);

pub async fn press_ctrl_v() -> Result<(), String> {
    let mut keyboard = connect_to_one_input_backend()?;
    keyboard
        .key(PASTE_MODIFIER, Direction::Press)
        .map_err(|error| error.to_string())?;

    sleep(KEY_DELAY).await;
    let v_key_result = keyboard.key(Key::Unicode('v'), Direction::Click);
    sleep(KEY_DELAY).await;
    let modifier_release_result = keyboard.key(PASTE_MODIFIER, Direction::Release);

    v_key_result
        .and(modifier_release_result)
        .map_err(|error| error.to_string())
}

fn connect_to_one_input_backend() -> Result<Enigo, String> {
    #[cfg(target_os = "linux")]
    if std::env::var_os("WAYLAND_DISPLAY").is_some() {
        let wayland_only = Settings {
            x11_display: Some(DISPLAY_NAME_X11_REFUSES.to_string()),
            ..Settings::default()
        };
        match Enigo::new(&wayland_only) {
            Ok(keyboard) => return Ok(keyboard),
            Err(error) => log::warn!("Wayland input unavailable, falling back to X11: {error}"),
        }
    }

    Enigo::new(&Settings::default()).map_err(|error| error.to_string())
}
