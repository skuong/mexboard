mod record_contents;

pub use record_contents::record_and_share_text;

use crate::clipboard::change_signal::ClipboardChangeSignal;
use record_contents::{record_clipboard_contents, ReadOutcome};
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::Duration;
use tauri::{AppHandle, Manager};
use tokio::time::{interval, MissedTickBehavior};

const POLL_INTERVAL: Duration = Duration::from_millis(500);

/// Whether the clipboard is being watched. Toggled by `set_monitoring`.
pub struct MonitorState {
    pub is_monitoring: AtomicBool,
}

impl Default for MonitorState {
    fn default() -> Self {
        Self {
            is_monitoring: AtomicBool::new(true),
        }
    }
}

/// Checks the system clipboard on a timer and records anything new in the
/// history. The clipboard itself is read only when its change signal moved,
/// because reading an image means fetching and decoding all of it.
pub fn start(app: &AppHandle) {
    let app = app.clone();
    let change_signal = ClipboardChangeSignal::start();
    tauri::async_runtime::spawn(async move {
        let mut poll_timer = interval(POLL_INTERVAL);
        // After a slow read, carry on at the normal pace instead of catching up.
        poll_timer.set_missed_tick_behavior(MissedTickBehavior::Delay);
        let mut last_read_change: Option<u64> = None;
        loop {
            // Wait on every iteration, paused or not, so pausing doesn't spin.
            poll_timer.tick().await;
            if !app
                .state::<MonitorState>()
                .is_monitoring
                .load(Ordering::Relaxed)
            {
                continue;
            }
            // Taken before reading, so a copy made during the read is read next time.
            let change = change_signal.change_number();
            if change.is_some() && change == last_read_change {
                continue;
            }
            if record_clipboard_contents(&app).await == ReadOutcome::Finished {
                last_read_change = change;
            }
        }
    });
}
