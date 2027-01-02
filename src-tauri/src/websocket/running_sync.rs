use std::sync::Arc;

use tauri::async_runtime::{spawn, JoinHandle};

use super::connection::{stay_connected, ServerAddress, SyncConnection, SyncTimings};
use super::syncing_desktop_app::SyncingDesktopApp;
use crate::sync_encryption::server_api::SyncServer;

pub struct RunningSync {
    server: SyncServer,
    task: JoinHandle<()>,
}

impl RunningSync {
    pub fn start(
        syncing_app: SyncingDesktopApp,
        connection: Arc<SyncConnection>,
        address: ServerAddress,
    ) -> Self {
        let server = syncing_app.server.clone();
        let task = spawn(async move {
            stay_connected(&syncing_app, &connection, &address, SyncTimings::default()).await;
        });
        Self { server, task }
    }

    pub fn is_connecting_to(&self, server: &SyncServer) -> bool {
        let has_stopped = self.task.inner().is_finished();
        !has_stopped && self.server == *server
    }

    pub async fn stop(self) {
        self.task.abort();
        let _ = self.task.await;
    }
}
