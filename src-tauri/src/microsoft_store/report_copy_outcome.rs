use tauri::AppHandle;
use tauri_plugin_dialog::{DialogExt, MessageDialogKind};

use super::copy_from_downloaded_app::{CopyError, CopyOutcome};

const COPY_FAILED_MESSAGE: &str = "Mexboard couldn't copy your history from the version you \
    downloaded from the website, so this version starts empty. Your history is still safe in the \
    other version.";

pub fn report_copy_outcome(app: &AppHandle, outcome: &Result<CopyOutcome, CopyError>) {
    match outcome {
        Ok(CopyOutcome::NothingToCopy) => {}
        Ok(CopyOutcome::Copied) => log::info!("Copied the history of the downloaded version"),
        Err(error) => {
            log::error!("Couldn't copy the data of the downloaded version: {error}");
            app.dialog()
                .message(COPY_FAILED_MESSAGE)
                .title("Mexboard")
                .kind(MessageDialogKind::Warning)
                .show(|_| {});
        }
    }
}
