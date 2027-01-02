use std::sync::atomic::{AtomicU32, Ordering};
use std::sync::{Arc, Mutex};
use std::time::Duration;

use serde_json::Value;
use tokio::task::JoinHandle;

use super::test_server::TestServer;
use super::{
    stay_connected, ConnectionStatus, SealedClip, ServerAddress, SyncConnection, SyncTimings,
    SyncingApp,
};

pub const QUICK_TIMINGS: SyncTimings = SyncTimings {
    first_retry_delay: Duration::from_millis(20),
    max_retry_delay: Duration::from_millis(80),
    stable_connection_time: Duration::from_secs(5),
    time_between_server_checks: Duration::from_millis(50),
    max_wait_for_answer: Duration::from_millis(400),
};

#[derive(Clone, Default)]
pub struct TestApp {
    connection: Arc<SyncConnection>,
    shown_statuses: Arc<Mutex<Vec<ConnectionStatus>>>,
    file_transfer_starts: Arc<AtomicU32>,
}

impl SyncingApp for TestApp {
    async fn prepare_encryption(&self) {}

    fn start_file_transfers(&self) {
        self.file_transfer_starts.fetch_add(1, Ordering::Relaxed);
    }

    fn newest_clip_time(&self) -> i64 {
        0
    }

    fn seal_clip(&self, text: &str) -> Result<SealedClip, String> {
        Ok(SealedClip {
            content: format!("sealed {text}"),
            is_encrypted: true,
        })
    }

    async fn handle_server_message(&self, message: &str) {
        let message: Value = serde_json::from_str(message).unwrap();
        let own_clips: Vec<String> = serde_json::from_value(message["ownClips"].clone()).unwrap();
        self.connection
            .clips_to_send
            .resume_without_clips_on_server(&own_clips);
    }

    fn show_status(&self, status: ConnectionStatus) {
        self.shown_statuses.lock().unwrap().push(status);
    }
}

impl TestApp {
    pub fn turn_sync_on(&self, server: &TestServer) -> JoinHandle<()> {
        let app = self.clone();
        let address = ServerAddress {
            websocket_url: server.url(),
            session_token: "token".into(),
            device_id: "laptop".into(),
        };
        tokio::spawn(async move {
            stay_connected(&app, &app.connection, &address, QUICK_TIMINGS).await;
        })
    }

    pub fn copy(&self, text: &str) {
        self.connection.clips_to_send.add(text.into());
    }

    pub fn status(&self) -> ConnectionStatus {
        self.connection.status()
    }

    pub fn shown_statuses(&self) -> Vec<ConnectionStatus> {
        self.shown_statuses.lock().unwrap().clone()
    }

    pub fn file_transfer_starts(&self) -> u32 {
        self.file_transfer_starts.load(Ordering::Relaxed)
    }
}
