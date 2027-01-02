use tauri::{AppHandle, Manager};

use super::api::FileTransferApi;
use super::handle_offer::fetch_waiting_offers;
use super::state::FileTransfersState;
use crate::sync_encryption::server_api::SyncServer;
use crate::websocket::sync_device_id;

pub async fn start_file_transfers(app: &AppHandle, server: SyncServer) -> Result<(), String> {
    let device_id = sync_device_id(app)?;
    app.state::<FileTransfersState>()
        .set_api(Some(FileTransferApi { server, device_id }));
    fetch_waiting_offers(app).await
}
