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
    Released,
    ReleasedAfterTakingFocus,
    StillHeld,
}

pub async fn wait_until_released(timeout: Duration) -> KeyRelease {
    #[cfg(target_os = "linux")]
    if std::env::var_os("WAYLAND_DISPLAY").is_some() {
        return wayland::wait_until_released(timeout).await;
    }
    polling::wait_until_released(timeout).await
}
