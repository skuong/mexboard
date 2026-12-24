use std::time::{Duration, Instant};

use tauri::{AppHandle, Manager, Runtime};

use super::PasteSequence;
use crate::clipboard::history_item::HistoryContent;
use crate::clipboard::ClipboardManager;
use crate::database::Database;
use crate::utils::held_modifiers::{self, KeyRelease};
use crate::utils::simulate_ctrl_v::{simulate_ctrl_v_after, FOCUS_DELAY};

/// How many of the newest items a run can paste.
const MAX_ITEMS: usize = 500;

/// How long to wait for the user to let go of the shortcut's modifiers
/// before giving up on a press.
const RELEASE_TIMEOUT: Duration = Duration::from_secs(3);

/// Lets the new clipboard content settle before pasting when no window had
/// to give up focus.
const SETTLE_DELAY: Duration = Duration::from_millis(40);

/// Pastes the run's next item. An `Err` says, in the user's words, why
/// nothing was pasted.
pub async fn paste_next<R: Runtime>(app: &AppHandle<R>, arrived: Instant) -> Result<(), String> {
    let sequence = app.state::<PasteSequence>();
    let _turn = sequence.presses.lock().await;

    if sequence.state().is_echo(arrived) {
        return Err(
            "The desktop took Mexboard's Ctrl+V for the shortcut again, \
            because the shortcut keys were still held"
                .into(),
        );
    }

    let key_release = held_modifiers::wait_until_released(RELEASE_TIMEOUT).await;
    if key_release == KeyRelease::StillHeld {
        return Err("The shortcut keys were held for over 3 seconds".into());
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
        _ if key_release == KeyRelease::ReleasedAfterTakingFocus => FOCUS_DELAY,
        _ => SETTLE_DELAY,
    };
    sequence
        .state()
        .mark_paste_keys_sent(Instant::now() + delay);
    simulate_ctrl_v_after(delay)
        .await
        .map_err(|error| format!("Mexboard couldn't press Ctrl+V: {error}"))
}
