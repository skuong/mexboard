//! A timed pause is kept in the settings file, so a restart before it ends
//! doesn't quietly start saving again. "Until I turn it back on" isn't kept:
//! a restart ends it, as it always has.

use super::saving_status::SavingStatus;
use serde_json::json;
use tauri::{AppHandle, Runtime};
use tauri_plugin_store::StoreExt;

const FILE_FIELD: &str = "savingPausedUntil";

pub fn save<R: Runtime>(app: &AppHandle<R>, status: SavingStatus) {
    let Ok(settings_file) = app.store(crate::settings::file_name()) else {
        return;
    };
    match status {
        SavingStatus::PausedUntil { until_ms } => settings_file.set(FILE_FIELD, json!(until_ms)),
        _ => {
            settings_file.delete(FILE_FIELD);
        }
    }
    if let Err(error) = settings_file.save() {
        log::warn!("Couldn't save when the pause ends: {error}");
    }
}

/// The pause that was running when Mexboard quit, if it hasn't ended yet.
pub fn read<R: Runtime>(app: &AppHandle<R>) -> Option<SavingStatus> {
    let until_ms = app
        .store(crate::settings::file_name())
        .ok()?
        .get(FILE_FIELD)?
        .as_f64()?;
    let status = SavingStatus::PausedUntil { until_ms };
    (!status.has_pause_ended()).then_some(status)
}
