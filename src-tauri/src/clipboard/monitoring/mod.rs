mod change_saving;
mod record_contents;
mod saved_pause;

pub use change_saving::{change_saving, restore_saved_pause};
pub use mexboard_protocol::methods::saving::{SavingChange, SavingStatus};
pub use record_contents::record_and_share_text;

use crate::clipboard::change_signal::ClipboardChangeSignal;
use change_saving::set_status;
use record_contents::{record_clipboard_contents, ReadOutcome};
use std::sync::{Mutex, PoisonError};
use std::time::Duration;
use tauri::{AppHandle, Manager};
use tokio::time::{interval, MissedTickBehavior};

const POLL_INTERVAL: Duration = Duration::from_millis(500);

pub struct MonitorState {
    status: Mutex<SavingStatus>,
}

impl Default for MonitorState {
    fn default() -> Self {
        Self {
            status: Mutex::new(SavingStatus::Saving),
        }
    }
}

impl MonitorState {
    pub fn status(&self) -> SavingStatus {
        *self.status.lock().unwrap_or_else(PoisonError::into_inner)
    }

    pub fn is_saving(&self) -> bool {
        self.status().is_saving()
    }

    fn set(&self, status: SavingStatus) {
        *self.status.lock().unwrap_or_else(PoisonError::into_inner) = status;
    }
}

pub fn start(app: &AppHandle) {
    let app = app.clone();
    let change_signal = ClipboardChangeSignal::start();
    tauri::async_runtime::spawn(async move {
        let mut poll_timer = interval(POLL_INTERVAL);
        poll_timer.set_missed_tick_behavior(MissedTickBehavior::Delay);
        let mut last_handled_change: Option<u64> = None;
        loop {
            poll_timer.tick().await;
            let change_before_read = change_signal.change_number();
            let status = app.state::<MonitorState>().status();
            if status.has_pause_ended() {
                set_status(&app, SavingStatus::Saving);
            } else if !status.is_saving() {
                last_handled_change = change_before_read;
                continue;
            }
            if change_before_read.is_some() && change_before_read == last_handled_change {
                continue;
            }
            if record_clipboard_contents(&app).await == ReadOutcome::Finished {
                last_handled_change = change_before_read;
            }
        }
    });
}
