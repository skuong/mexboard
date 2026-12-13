use std::time::{SystemTime, UNIX_EPOCH};

use tauri::{command, State};

use crate::sync_encryption::state::SyncEncryptionState;

use super::WaitingForApproval;

/// The request this device is still waiting on, if it hasn't expired, so
/// reopening the settings shows it again instead of asking a second time.
#[command]
#[specta::specta]
pub fn current_sync_key_request(
    state: State<'_, SyncEncryptionState>,
) -> Option<WaitingForApproval> {
    let request = state.pending_request_summary()?;
    if request.expires_at <= now_in_milliseconds() {
        return None;
    }
    Some(WaitingForApproval {
        pairing_code: request.pairing_code,
        expires_at: request.expires_at,
    })
}

fn now_in_milliseconds() -> f64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map_or(0.0, |elapsed| elapsed.as_millis() as f64)
}
