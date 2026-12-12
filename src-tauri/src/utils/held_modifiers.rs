//! Waiting for the user to let go of Ctrl, Alt, Shift and Super.
//!
//! Mexboard pastes by sending Ctrl+V (Cmd+V on macOS). If the user is still
//! holding the shortcut's modifiers, Windows and X11 add them to those keys,
//! so the app underneath would get Ctrl+Alt+V instead of Ctrl+V, and the
//! shortcut could even fire again. On those systems Mexboard waits until the
//! modifiers are up. macOS needs no wait: enigo sends its events with their
//! own modifier flags, independent of the keys held. Wayland offers no way to
//! read the keyboard, so there is nothing to wait on.

use std::time::Duration;
use tokio::time::{sleep, Instant};

const POLL_INTERVAL: Duration = Duration::from_millis(15);

/// Waits until no modifier key is held, for at most `timeout`. Returns
/// `false` if they were still held when the time ran out.
pub async fn wait_until_released(timeout: Duration) -> bool {
    let deadline = Instant::now() + timeout;
    let Some(mut reader) = ModifierReader::open() else {
        return true;
    };
    loop {
        match reader.any_held() {
            Some(true) => {}
            // Up, or the state can't be read: don't hold the paste back.
            Some(false) | None => return true,
        }
        if Instant::now() >= deadline {
            return false;
        }
        sleep(POLL_INTERVAL).await;
    }
}

#[cfg(target_os = "windows")]
struct ModifierReader;

#[cfg(target_os = "windows")]
impl ModifierReader {
    fn open() -> Option<Self> {
        Some(Self)
    }

    fn any_held(&mut self) -> Option<bool> {
        use windows_sys::Win32::UI::Input::KeyboardAndMouse::{
            GetAsyncKeyState, VK_CONTROL, VK_LWIN, VK_MENU, VK_RWIN, VK_SHIFT,
        };
        let held = [VK_CONTROL, VK_MENU, VK_SHIFT, VK_LWIN, VK_RWIN]
            .into_iter()
            // The high bit is set while the key is down.
            .any(|key| unsafe { GetAsyncKeyState(i32::from(key)) } < 0);
        Some(held)
    }
}

#[cfg(target_os = "linux")]
struct ModifierReader {
    connection: x11rb::rust_connection::RustConnection,
    root: u32,
}

#[cfg(target_os = "linux")]
impl ModifierReader {
    fn open() -> Option<Self> {
        use x11rb::connection::Connection;
        // Under Wayland an X connection goes to XWayland, which only sees the
        // keyboard while one of its own windows has focus.
        if std::env::var_os("WAYLAND_DISPLAY").is_some() {
            return None;
        }
        let (connection, screen) = x11rb::connect(None).ok()?;
        let root = connection.setup().roots.get(screen)?.root;
        Some(Self { connection, root })
    }

    fn any_held(&mut self) -> Option<bool> {
        use x11rb::protocol::xproto::{ConnectionExt, KeyButMask};
        let mask = self
            .connection
            .query_pointer(self.root)
            .ok()?
            .reply()
            .ok()?
            .mask;
        let modifiers =
            KeyButMask::SHIFT | KeyButMask::CONTROL | KeyButMask::MOD1 | KeyButMask::MOD4;
        Some(mask.intersects(modifiers))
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
