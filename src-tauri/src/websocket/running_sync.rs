use std::sync::Arc;

use tauri::async_runtime::JoinHandle;

use super::app_sync_device::AppSyncDevice;
use super::connection::{keep_connected, SocketAddress, SyncLink, SyncTimings};
use crate::sync_encryption::server_api::SyncServer;

pub struct RunningSync {
    server: SyncServer,
    task: JoinHandle<()>,
}

impl RunningSync {
    pub fn start(device: AppSyncDevice, link: Arc<SyncLink>, address: SocketAddress) -> Self {
        Self {
            server: device.server.clone(),
            task: tauri::async_runtime::spawn(async move {
                keep_connected(&device, &link, &address, SyncTimings::default()).await;
            }),
        }
    }

    pub fn serves(&self, server: &SyncServer) -> bool {
        self.server == *server && !self.task.inner().is_finished()
    }

    pub async fn stop(self) {
        self.task.abort();
        let _ = self.task.await;
    }
}
