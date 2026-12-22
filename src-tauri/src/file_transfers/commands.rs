//! Tauri commands for sending and receiving files, called by the window.

use std::sync::atomic::Ordering;
use tauri::{command, AppHandle, Manager};

use super::api::FileTransferApi;
use super::describe_error::describe_error;
use super::handle_offer::fetch_waiting_offers;
use super::protocol::FileOfferOutcome;
use super::publish::publish;
use super::send_requests::SendRequests;
use super::state::FileTransfersState;
use super::views::{FileTransfers, IncomingStatus, OutgoingStatus};
use super::{receive_files, send_files};
use crate::sync_encryption::server_api::SyncServer;
use crate::websocket::sync_device_id;

/// Run once sync connects: lets transfers reach the server, and fetches files
/// sent while this computer was away.
#[command]
#[specta::specta]
pub async fn start_file_transfers(app: AppHandle, server: SyncServer) -> Result<(), String> {
    let device_id = sync_device_id(&app)?;
    app.state::<FileTransfersState>()
        .set_api(Some(FileTransferApi { server, device_id }));
    fetch_waiting_offers(&app).await
}

#[command]
#[specta::specta]
pub fn list_file_transfers(app: AppHandle) -> FileTransfers {
    app.state::<FileTransfersState>().snapshot()
}

/// Seals and uploads files for the chosen devices. Returns the transfer's id.
#[command]
#[specta::specta]
pub async fn send_files_to_devices(
    app: AppHandle,
    paths: Vec<String>,
    to_device_ids: Vec<String>,
) -> Result<String, String> {
    send_files::send_files(&app, paths, to_device_ids).await
}

/// Files another program asked to send, such as a file manager's
/// "Send to device" menu, for the Send dialog. Each is handed over once.
#[command]
#[specta::specta]
pub fn take_send_requests(app: AppHandle) -> Vec<String> {
    app.state::<SendRequests>().take()
}

#[command]
#[specta::specta]
pub async fn download_offered_files(app: AppHandle, id: String) -> Result<(), String> {
    receive_files::receive_files(&app, &id).await
}

/// "Not now": the sender is told, and the server deletes the files once no
/// other device is waiting for them.
#[command]
#[specta::specta]
pub async fn decline_offered_files(app: AppHandle, id: String) -> Result<(), String> {
    let state = app.state::<FileTransfersState>();
    let api = state.api().ok_or("Connect to sync to decline files.")?;
    api.finish_offer(&id, FileOfferOutcome::Declined)
        .await
        .map_err(|error| describe_error(&error))?;
    state.remove(&id);
    publish(&app);
    Ok(())
}

/// Stops an upload or download. Files already sent but not yet received are
/// taken back from the server.
#[command]
#[specta::specta]
pub async fn cancel_file_transfer(app: AppHandle, id: String) -> Result<(), String> {
    let state = app.state::<FileTransfersState>();
    if let Some(entry_status) = state.update_incoming(&id, |entry| {
        entry.cancelled.store(true, Ordering::Relaxed);
        entry.view.status
    }) {
        return match entry_status {
            IncomingStatus::Downloading => Ok(()),
            _ => Err("These files aren't downloading.".into()),
        };
    }
    let status = state
        .update_outgoing(&id, |entry| {
            entry.cancelled.store(true, Ordering::Relaxed);
            entry.view.status
        })
        .ok_or("Mexboard has no transfer with this id.")?;
    // An upload stops on its own before the next chunk; a finished one is taken back here.
    if status == OutgoingStatus::Sent {
        let api = state.api().ok_or("Connect to sync to take back files.")?;
        api.cancel(&id)
            .await
            .map_err(|error| describe_error(&error))?;
        state.update_outgoing(&id, |entry| entry.view.status = OutgoingStatus::Cancelled);
        publish(&app);
    }
    Ok(())
}

/// Takes a finished transfer off the list. Saved files stay where they are.
#[command]
#[specta::specta]
pub fn dismiss_file_transfer(app: AppHandle, id: String) {
    app.state::<FileTransfersState>().remove(&id);
    publish(&app);
}
