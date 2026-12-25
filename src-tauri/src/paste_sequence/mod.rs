//! "Paste history in order": each press of the shortcut pastes the next
//! older history item, starting from the newest, or the next of the clips
//! the user lined up in Mexboard's window.
//!
//! A run starts over when something new is copied, when the shortcut hasn't
//! been pressed for [`run::IDLE_RESET`], or when the user pastes or copies
//! from Mexboard's window. Mexboard can't see the user pressing the normal
//! Ctrl+V in another app, so that doesn't end a run.

pub(crate) mod commands;
mod paste_next;
mod run;

pub use run::Observed;
use run::RunState;
use std::sync::{Mutex, MutexGuard, PoisonError};
use std::time::Instant;
use tauri::{AppHandle, Emitter, Manager, Runtime};

/// Sent after each press has been handled, so Settings can show whether the
/// paste went through.
pub const PASTE_FINISHED_EVENT: &str = "paste-history-in-order-finished";

#[derive(Default)]
pub struct PasteSequence {
    state: Mutex<RunState>,
    /// Handles one press at a time, in the order they arrived.
    presses: tokio::sync::Mutex<()>,
    /// Why the last press pasted nothing, until a press pastes again.
    last_failure: Mutex<Option<String>>,
}

impl PasteSequence {
    /// Ends any run. The next press starts from the newest item.
    pub fn reset(&self) {
        self.state().reset();
    }

    /// Starts a run over the clips the user picked, in the order they picked them.
    pub fn line_up(&self, ids: Vec<u32>) {
        self.state().line_up(ids, Instant::now());
    }

    /// Call before Mexboard puts `hash`'s content on the clipboard itself, so
    /// the monitor leaves it out of the history.
    pub fn mark_written(&self, hash: [u8; 32]) {
        self.state().mark_written(hash);
    }

    /// Tells the run what the clipboard monitor just read. When this returns
    /// [`Observed::OwnWrite`], the monitor should leave the history as it is.
    pub fn observe(&self, hash: [u8; 32]) -> Observed {
        self.state().observe(hash)
    }

    /// Why the last press pasted nothing, if it didn't paste.
    pub fn last_failure(&self) -> Option<String> {
        lock_ignoring_poison(&self.last_failure).clone()
    }

    fn state(&self) -> MutexGuard<'_, RunState> {
        lock_ignoring_poison(&self.state)
    }
}

/// Neither value is ever left half-updated, so poisoning is ignored.
fn lock_ignoring_poison<T>(mutex: &Mutex<T>) -> MutexGuard<'_, T> {
    mutex.lock().unwrap_or_else(PoisonError::into_inner)
}

/// Handles one press of the shortcut, or one `mexboard paste-next`.
pub fn press<R: Runtime>(app: &AppHandle<R>) {
    let arrived = Instant::now();
    let app = app.clone();
    tauri::async_runtime::spawn(async move {
        let result = paste_next::paste_next(&app, arrived).await;
        if let Err(failure) = &result {
            log::warn!("Paste history in order: {failure}");
        }
        let sequence = app.state::<PasteSequence>();
        *lock_ignoring_poison(&sequence.last_failure) = result.err();
        let _ = app.emit(PASTE_FINISHED_EVENT, ());
    });
}
