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
