use tauri::{AppHandle, Emitter, Manager};

use super::connection::{ConnectionStatus, SealedClip, SyncingApp};
use super::handle_server_message::handle_server_message;
use super::seal_outgoing_clip::seal_outgoing_clip;
use super::WebSocketState;
use crate::file_transfers::start_file_transfers;
use crate::sync_encryption::prepare_sync_encryption;
use crate::sync_encryption::server_api::SyncServer;
use crate::sync_encryption::SyncEncryptionState;

const CONNECTION_CHANGED_EVENT: &str = "sync::connection-changed";

pub struct SyncingDesktopApp {
    pub app: AppHandle,
    pub server: SyncServer,
}

impl SyncingApp for SyncingDesktopApp {
    async fn prepare_encryption(&self) {
        if let Err(error) = prepare_sync_encryption(&self.app, &self.server).await {
            log::debug!("Could not prepare end-to-end encryption: {error}");
        }
    }

    fn start_file_transfers(&self) {
        let (app, server) = (self.app.clone(), self.server.clone());
        tauri::async_runtime::spawn(async move {
            if let Err(error) = start_file_transfers(&app, server).await {
                log::warn!("Could not start file transfers: {error}");
            }
        });
    }

    fn newest_clip_time(&self) -> i64 {
        self.app.state::<WebSocketState>().newest_clip_time()
    }

    fn seal_clip(&self, text: &str) -> Result<SealedClip, String> {
        seal_outgoing_clip(&self.app.state::<SyncEncryptionState>(), text)
    }

    async fn handle_server_message(&self, message: &str) {
        handle_server_message(&self.app, message).await;
    }

    fn show_status(&self, status: ConnectionStatus) {
        show_connection_status(&self.app, status);
    }
}

pub fn show_connection_status(app: &AppHandle, status: ConnectionStatus) {
    let _ = app.emit(CONNECTION_CHANGED_EVENT, status);
}
