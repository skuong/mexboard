pub(crate) mod commands;
mod paste_next;
mod run;

pub use run::Observed;
use run::RunState;
use std::sync::{Mutex, MutexGuard, PoisonError};
use std::time::Instant;
use tauri::{AppHandle, Emitter, Manager, Runtime};

pub const PASTE_FINISHED_EVENT: &str = "paste-history-in-order-finished";

#[derive(Default)]
pub struct PasteSequence {
    state: Mutex<RunState>,
    presses: tokio::sync::Mutex<()>,
    last_failure: Mutex<Option<String>>,
}

impl PasteSequence {
    pub fn end_run(&self) {
        self.state().end_run();
    }

    pub fn line_up(&self, ids: Vec<u32>) {
        self.state().line_up(ids, Instant::now());
    }

    pub fn mark_own_write(&self, hash: [u8; 32]) {
        self.state().mark_own_write(hash);
    }

    pub fn observe(&self, hash: [u8; 32]) -> Observed {
        self.state().observe(hash)
    }

    pub fn last_failure(&self) -> Option<String> {
        lock_ignoring_poison(&self.last_failure).clone()
    }

    fn state(&self) -> MutexGuard<'_, RunState> {
        lock_ignoring_poison(&self.state)
    }
}

fn lock_ignoring_poison<T>(mutex: &Mutex<T>) -> MutexGuard<'_, T> {
    mutex.lock().unwrap_or_else(PoisonError::into_inner)
}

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
