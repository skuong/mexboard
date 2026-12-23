use super::saving_status::{SavingChange, SavingStatus};
use super::{saved_pause, MonitorState};
use tauri::{AppHandle, Emitter, Manager, Runtime};

/// Sent to every window with the new `SavingStatus`.
pub const SAVING_STATUS_CHANGED_EVENT: &str = "clipboard::saving-status-changed";

/// Pauses or resumes saving, from Settings, the tray, the CLI or `mxb`.
pub fn change_saving<R: Runtime>(app: &AppHandle<R>, change: SavingChange) {
    set_status(app, change.into_status());
}

/// Picks up a timed pause that was running when Mexboard quit.
pub fn restore_saved_pause<R: Runtime>(app: &AppHandle<R>) {
    if let Some(status) = saved_pause::read(app) {
        set_status(app, status);
    }
}

pub(super) fn set_status<R: Runtime>(app: &AppHandle<R>, status: SavingStatus) {
    app.state::<MonitorState>().set(status);
    saved_pause::save(app, status);
    crate::tray::show_saving_status(app, status);
    let _ = app.emit(SAVING_STATUS_CHANGED_EVENT, status);
}
