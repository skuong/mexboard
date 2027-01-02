use std::sync::atomic::{AtomicI64, Ordering};
use std::sync::Arc;

use tauri::AppHandle;
use tokio::sync::Mutex;

use super::connection::{ConnectionStatus, ServerAddress, SyncConnection};
use super::daily_limit_notice::DailyLimitNotice;
use super::running_sync::RunningSync;
use super::sync_device_id;
use super::syncing_desktop_app::{show_connection_status, SyncingDesktopApp};
use crate::sync_encryption::sealed_clip::MAX_CLIP_BYTES;
use crate::sync_encryption::server_api::SyncServer;

const NO_CLIP_YET: i64 = 0;

#[derive(Default)]
pub struct WebSocketState {
    pub(super) connection: Arc<SyncConnection>,
    pub(super) daily_limit_notice: DailyLimitNotice,
    running_sync: Mutex<Option<RunningSync>>,
    newest_clip_time: AtomicI64,
}

impl WebSocketState {
    pub(super) async fn start_sync(
        &self,
        app: AppHandle,
        websocket_url: String,
        server: SyncServer,
    ) -> Result<(), String> {
        let mut running_sync = self.running_sync.lock().await;
        if running_sync
            .as_ref()
            .is_some_and(|sync| sync.is_connecting_to(&server))
        {
            return Ok(());
        }
        if let Some(previous_sync) = running_sync.take() {
            previous_sync.stop().await;
            self.connection.turn_off();
        }

        self.skip_clips_from_before_the_first_start();
        let address = ServerAddress {
            websocket_url,
            session_token: server.session_token.clone(),
            device_id: sync_device_id(&app)?,
        };
        let syncing_app = SyncingDesktopApp { app, server };
        *running_sync = Some(RunningSync::start(
            syncing_app,
            self.connection.clone(),
            address,
        ));
        Ok(())
    }

    pub(super) async fn stop_sync(&self, app: &AppHandle) {
        if let Some(running_sync) = self.running_sync.lock().await.take() {
            running_sync.stop().await;
        }
        self.connection.turn_off();
        show_connection_status(app, ConnectionStatus::Off);
    }

    pub fn status(&self) -> ConnectionStatus {
        self.connection.status()
    }

    pub(crate) async fn send_frame(&self, frame: String) -> Result<(), String> {
        self.connection.send_message(frame).await
    }

    pub(crate) fn share_clip(&self, text: String) {
        if self.status().is_on() && text.len() <= MAX_CLIP_BYTES {
            self.connection.clips_to_send.add(text);
        }
    }

    pub(super) fn newest_clip_time(&self) -> i64 {
        self.newest_clip_time.load(Ordering::Relaxed)
    }

    pub(super) fn remember_clip_time(&self, created_at: i64) {
        self.newest_clip_time
            .fetch_max(created_at, Ordering::Relaxed);
    }

    fn skip_clips_from_before_the_first_start(&self) {
        if self.newest_clip_time() == NO_CLIP_YET {
            self.remember_clip_time(chrono::Utc::now().timestamp_millis());
        }
    }
}

#[cfg(test)]
mod tests {
    use super::WebSocketState;

    #[test]
    fn the_first_connection_brings_in_no_old_clips() {
        let started_at = chrono::Utc::now().timestamp_millis();
        let state = WebSocketState::default();
        state.skip_clips_from_before_the_first_start();
        assert!(state.newest_clip_time() >= started_at);
    }

    #[test]
    fn a_reconnect_asks_for_clips_since_the_newest_one() {
        let state = WebSocketState::default();
        state.remember_clip_time(200);
        state.remember_clip_time(100);
        state.skip_clips_from_before_the_first_start();
        assert_eq!(state.newest_clip_time(), 200);
    }

    #[test]
    fn clips_copied_while_sync_is_off_are_not_kept_for_later() {
        let state = WebSocketState::default();
        state.share_clip("copied while off".into());
        assert!(state.connection.clips_to_send.texts().is_empty());
    }
}
