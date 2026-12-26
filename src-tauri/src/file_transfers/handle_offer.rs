//! What happens when another device offers this computer files.

use tauri::{AppHandle, Manager};

use super::auto_download_setting::downloads_small_files;
use super::limits::AUTO_DOWNLOAD_MAX_SIZE;
use super::open_offer::open_offer;
use super::protocol::{FileOffer, FileOfferOutcome};
use super::publish::publish;
use super::receive_files::receive_files;
use super::state::FileTransfersState;
use super::views::IncomingStatus;
use crate::sync_encryption::SyncEncryptionState;

/// Lists the offer for the window, and downloads it straight away when it's
/// small and the user lets small files download on their own.
pub fn handle_offer(app: &AppHandle, offer: &FileOffer) {
    let Some(key) = app.state::<SyncEncryptionState>().usable_key() else {
        return log::debug!("Ignored a file offer: this computer has no key yet");
    };
    let Some(entry) = open_offer(&key, offer) else {
        return;
    };
    let total_bytes = entry.view.total_bytes;
    let state = app.state::<FileTransfersState>();
    state.remove_unfinished_direct(&offer.id);
    if !state.add_incoming(entry) {
        return report_if_already_saved(app, &offer.id);
    }
    publish(app);
    if total_bytes <= AUTO_DOWNLOAD_MAX_SIZE as f64 && downloads_small_files(app) {
        let (app, id) = (app.clone(), offer.id.clone());
        tauri::async_runtime::spawn(async move {
            if let Err(error) = receive_files(&app, &id).await {
                log::warn!("Could not download offered files: {error}");
            }
        });
    }
}

/// Files that came directly are offered again when the phone missed the last answer.
fn report_if_already_saved(app: &AppHandle, id: &str) {
    let state = app.state::<FileTransfersState>();
    let status = state.update_incoming(id, |entry| entry.view.status);
    let (Some(IncomingStatus::Received), Some(api)) = (status, state.api()) else {
        return;
    };
    let id = id.to_owned();
    tauri::async_runtime::spawn(async move {
        if let Err(error) = api.finish_offer(&id, FileOfferOutcome::Received).await {
            log::warn!("Could not tell the server the files arrived: {error}");
        }
    });
}

/// Fetches offers that arrived while this computer was away.
pub async fn fetch_waiting_offers(app: &AppHandle) -> Result<(), String> {
    let api = app
        .state::<FileTransfersState>()
        .api()
        .ok_or("Not connected")?;
    let offers = api.list_offers().await.map_err(|error| error.to_string())?;
    offers.iter().for_each(|offer| handle_offer(app, offer));
    Ok(())
}
