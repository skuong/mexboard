//! What happens when another device offers this computer files.

use tauri::{AppHandle, Manager};

use super::auto_download_setting::downloads_small_files;
use super::limits::AUTO_DOWNLOAD_MAX_SIZE;
use super::open_offer::open_offer;
use super::protocol::FileOffer;
use super::publish::publish;
use super::receive_files::receive_files;
use super::state::FileTransfersState;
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
    if !app.state::<FileTransfersState>().add_incoming(entry) {
        return;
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
