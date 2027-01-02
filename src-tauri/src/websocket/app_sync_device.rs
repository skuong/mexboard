use tauri::{AppHandle, Emitter, Manager};

use super::connection::{ConnectionStatus, OutgoingClip, SyncDevice};
use super::handle_server_message::handle_server_message;
use super::outgoing_clip::seal_outgoing_clip;
use super::WebSocketState;
use crate::file_transfers::start_file_transfers;
use crate::sync_encryption::prepare_sync_encryption;
use crate::sync_encryption::server_api::SyncServer;
use crate::sync_encryption::SyncEncryptionState;

const STATUS_CHANGED_EVENT: &str = "sync::connection-changed";

pub struct AppSyncDevice {
    pub app: AppHandle,
    pub server: SyncServer,
}

impl SyncDevice for AppSyncDevice {
    async fn prepare_to_connect(&self) {
        if let Err(error) = prepare_sync_encryption(&self.app, &self.server).await {
            log::debug!("Could not prepare end-to-end encryption: {error}");
        }
    }

    fn newest_clip_at(&self) -> i64 {
        self.app.state::<WebSocketState>().newest_clip_at()
    }

    fn start_work_that_needs_sync(&self) {
        let (app, server) = (self.app.clone(), self.server.clone());
        tauri::async_runtime::spawn(async move {
            if let Err(error) = start_file_transfers(&app, server).await {
                log::warn!("Could not start file transfers: {error}");
            }
        });
    }

    async fn receive_frame(&self, frame: &str) {
        handle_server_message(&self.app, frame).await;
    }

    fn seal_for_sending(&self, text: &str) -> Result<OutgoingClip, String> {
        seal_outgoing_clip(&self.app.state::<SyncEncryptionState>(), text)
    }

    fn show_status(&self, status: ConnectionStatus) {
        show_status(&self.app, status);
    }
}

pub fn show_status(app: &AppHandle, status: ConnectionStatus) {
    let _ = app.emit(STATUS_CHANGED_EVENT, status);
}
