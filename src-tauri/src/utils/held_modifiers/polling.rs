//! Waiting by reading the keyboard's state over and over, on systems that let
//! any app read it: Windows and X11.

use std::time::Duration;
use tokio::time::{sleep, Instant};

#[cfg(target_os = "windows")]
use super::windows_reader::ModifierReader;
#[cfg(target_os = "linux")]
use super::x11_reader::ModifierReader;
use super::KeyRelease;

const POLL_INTERVAL: Duration = Duration::from_millis(15);

pub async fn wait_until_released(timeout: Duration) -> KeyRelease {
    let deadline = Instant::now() + timeout;
    let Some(mut reader) = ModifierReader::open() else {
        return KeyRelease::Released;
    };
    loop {
        match reader.any_held() {
            Some(true) => {}
            // Up, or the state can't be read: don't hold the paste back.
            Some(false) | None => return KeyRelease::Released,
        }
        if Instant::now() >= deadline {
            return KeyRelease::StillHeld;
        }
        sleep(POLL_INTERVAL).await;
    }
}

#[cfg(not(any(target_os = "windows", target_os = "linux")))]
struct ModifierReader;

#[cfg(not(any(target_os = "windows", target_os = "linux")))]
impl ModifierReader {
    fn open() -> Option<Self> {
        None
    }

    fn any_held(&mut self) -> Option<bool> {
        None
    }
}
