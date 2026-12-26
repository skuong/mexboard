use tauri::{AppHandle, Emitter, Manager};

use super::state::FileTransfersState;

pub const CHANGED_EVENT: &str = "file-transfers::changed";

pub fn publish(app: &AppHandle) {
    let snapshot = app.state::<FileTransfersState>().snapshot();
    let _ = app.emit(CHANGED_EVENT, snapshot);
}
