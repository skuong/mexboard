//! "Paste history in order": each press of the shortcut pastes the next
//! older history item, starting from the newest.
//!
//! A run starts over when something new is copied, when the shortcut hasn't
//! been pressed for [`run::IDLE_RESET`], or when the user pastes or copies
//! from Mexboard's window. Mexboard can't see the user pressing the normal
//! Ctrl+V in another app, so that doesn't end a run.

mod run;

use crate::clipboard::history_item::HistoryContent;
use crate::clipboard::ClipboardManager;
use crate::database::Database;
use crate::utils::held_modifiers;
use crate::utils::simulate_ctrl_v::{simulate_ctrl_v_after, FOCUS_DELAY};
pub use run::Observed;
use run::RunState;
use std::sync::{Mutex, MutexGuard, PoisonError};
use std::time::{Duration, Instant};
use tauri::{AppHandle, Manager, Runtime};

/// How many of the newest items a run can paste.
const MAX_ITEMS: usize = 500;

/// How long to wait for the user to let go of the shortcut's modifiers
/// before giving up on a press.
const RELEASE_TIMEOUT: Duration = Duration::from_secs(3);

/// Lets the new clipboard content settle before pasting when no window had
/// to give up focus.
const SETTLE_DELAY: Duration = Duration::from_millis(40);

#[derive(Default)]
pub struct PasteSequence {
    state: Mutex<RunState>,
    /// Handles one press at a time, in the order they arrived.
    presses: tokio::sync::Mutex<()>,
}

impl PasteSequence {
    /// Ends any run. The next press starts from the newest item.
    pub fn reset(&self) {
        self.state().reset();
    }

    /// Tells the run what the clipboard monitor just read. When this returns
    /// [`Observed::OwnWrite`], the monitor should leave the history as it is.
    pub fn observe(&self, hash: [u8; 32]) -> Observed {
        self.state().observe(hash)
    }

    /// The bookkeeping is never left half-updated, so poisoning is ignored.
    fn state(&self) -> MutexGuard<'_, RunState> {
        self.state.lock().unwrap_or_else(PoisonError::into_inner)
    }
}

/// Handles one press of the shortcut, or one `mexboard paste-next`.
pub fn press<R: Runtime>(app: &AppHandle<R>) {
    let arrived = Instant::now();
    let app = app.clone();
    tauri::async_runtime::spawn(async move {
        if let Err(error) = paste_next(&app, arrived).await {
            log::warn!("Paste history in order: {error}");
        }
    });
}

async fn paste_next<R: Runtime>(app: &AppHandle<R>, arrived: Instant) -> Result<(), String> {
    let sequence = app.state::<PasteSequence>();
    let _turn = sequence.presses.lock().await;

    if sequence.state().is_echo(arrived) {
        log::debug!("Ignored a press caused by Mexboard's own paste keys");
        return Ok(());
    }

    if !held_modifiers::wait_until_released(RELEASE_TIMEOUT).await {
        return Err("the shortcut keys were held too long, so nothing was pasted".into());
    }

    let database = app.state::<Database>();
    let id = sequence
        .state()
        .next_id(Instant::now(), || {
            database.newest_ids_without_secrets(MAX_ITEMS)
        })
        .map_err(String::from)?;
    let Some(id) = id else {
        log::info!("Paste history in order reached the oldest item");
        return Ok(());
    };

    let content = HistoryContent::load(&database, id)?;
    // Marked before writing, so the monitor never mistakes it for a new copy.
    sequence.state().mark_written(content.hash());
    content.write_to(&app.state::<ClipboardManager>()).await?;

    let delay = match app.get_webview_window("main") {
        Some(window) if window.is_visible().unwrap_or(false) => {
            let _ = window.hide();
            FOCUS_DELAY
        }
        _ => SETTLE_DELAY,
    };
    sequence
        .state()
        .mark_paste_keys_sent(Instant::now() + delay);
    simulate_ctrl_v_after(delay).await
}
