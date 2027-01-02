pub mod commands;
pub use commands::*;

mod app_sync_device;
mod connection;
pub use connection::ConnectionStatus;
mod daily_limit_notice;
mod device_id;
pub(crate) use device_id::sync_device_id;
mod handle_server_message;
mod outgoing_clip;
mod protocol;
pub(crate) use protocol::relay_frame;
mod receive_backlog;
mod receive_clip;
mod running_sync;

use std::sync::atomic::{AtomicI64, Ordering};
use std::sync::Arc;

use app_sync_device::{show_status, AppSyncDevice};
use connection::{SocketAddress, SyncLink};
use running_sync::RunningSync;
use tauri::AppHandle;
use tokio::sync::Mutex;

use crate::sync_encryption::sealed_clip::MAX_CLIP_BYTES;
use crate::sync_encryption::server_api::SyncServer;

#[derive(Default)]
pub struct WebSocketState {
    link: Arc<SyncLink>,
    running: Mutex<Option<RunningSync>>,
    newest_clip_at: AtomicI64,
    daily_limit_notice: daily_limit_notice::DailyLimitNotice,
}

impl WebSocketState {
    async fn start(
        &self,
        app: AppHandle,
        websocket_url: String,
        server: SyncServer,
    ) -> Result<(), String> {
        let mut running = self.running.lock().await;
        if running.as_ref().is_some_and(|sync| sync.serves(&server)) {
            return Ok(());
        }
        if let Some(previous) = running.take() {
            previous.stop().await;
            self.link.turn_off();
        }
        self.remember_when_sync_first_started();
        let address = SocketAddress {
            server_url: websocket_url,
            bearer_token: server.session_token.clone(),
            device_id: sync_device_id(&app)?,
        };
        let device = AppSyncDevice { app, server };
        *running = Some(RunningSync::start(device, self.link.clone(), address));
        Ok(())
    }

    async fn stop(&self, app: &AppHandle) {
        if let Some(running) = self.running.lock().await.take() {
            running.stop().await;
        }
        self.link.turn_off();
        show_status(app, ConnectionStatus::Off);
    }

    pub(crate) async fn send_frame(&self, frame: String) -> Result<(), String> {
        self.link.send_frame(frame).await
    }

    pub(crate) fn share_clip(&self, text: String) {
        if self.status().is_on() && text.len() <= MAX_CLIP_BYTES {
            self.link.unsent_clips.hold(text);
        }
    }

    pub fn status(&self) -> ConnectionStatus {
        self.link.status()
    }

    fn newest_clip_at(&self) -> i64 {
        self.newest_clip_at.load(Ordering::Relaxed)
    }

    fn note_clip_received_at(&self, created_at: i64) {
        self.newest_clip_at.fetch_max(created_at, Ordering::Relaxed);
    }

    fn remember_when_sync_first_started(&self) {
        let now = chrono::Utc::now().timestamp_millis();
        let _ = self
            .newest_clip_at
            .compare_exchange(0, now, Ordering::Relaxed, Ordering::Relaxed);
    }
}

#[cfg(test)]
mod tests {
    use super::WebSocketState;

    #[test]
    fn the_first_connection_brings_in_no_old_clips() {
        let opened_at = chrono::Utc::now().timestamp_millis();
        let state = WebSocketState::default();
        state.remember_when_sync_first_started();
        assert!(state.newest_clip_at() >= opened_at);
    }

    #[test]
    fn a_reconnect_asks_for_clips_since_the_newest_one() {
        let state = WebSocketState::default();
        state.note_clip_received_at(200);
        state.note_clip_received_at(100);
        state.remember_when_sync_first_started();
        assert_eq!(state.newest_clip_at(), 200);
    }

    #[test]
    fn clips_copied_while_sync_is_off_are_not_held_for_later() {
        let state = WebSocketState::default();
        state.share_clip("copied while off".into());
        assert!(state.link.unsent_clips.is_empty());
    }
}
