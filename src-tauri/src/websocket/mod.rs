pub mod commands;
pub use commands::*;

#[allow(dead_code)]
mod connection;
mod daily_limit_notice;
mod device_id;
pub(crate) use device_id::sync_device_id;
mod handle_server_message;
mod protocol;
pub(crate) use protocol::relay_frame;
mod receive_clip;

use futures_util::stream::SplitSink;
use std::sync::atomic::{AtomicI64, Ordering};
use tokio::net::TcpStream;
use tokio::sync::Mutex;
use tokio::task::JoinHandle;
use tokio_tungstenite::tungstenite::protocol::Message;
use tokio_tungstenite::{MaybeTlsStream, WebSocketStream};

type Socket = WebSocketStream<MaybeTlsStream<TcpStream>>;
type Writer = SplitSink<Socket, Message>;

#[derive(Default)]
pub struct WebSocketState {
    writer: std::sync::Arc<Mutex<Option<Writer>>>,
    reader: Mutex<Option<JoinHandle<()>>>,
    newest_clip_at: AtomicI64,
    daily_limit_notice: daily_limit_notice::DailyLimitNotice,
}

impl WebSocketState {
    async fn close(&self) {
        if let Some(reader) = self.reader.lock().await.take() {
            reader.abort();
        }
        *self.writer.lock().await = None;
    }

    pub(crate) async fn send_frame(&self, frame: String) -> Result<(), String> {
        use futures_util::SinkExt;
        let mut writer = self.writer.lock().await;
        let writer = writer.as_mut().ok_or("Not connected")?;
        writer
            .send(Message::text(frame))
            .await
            .map_err(|error| error.to_string())
    }

    pub async fn is_connected(&self) -> bool {
        self.writer.lock().await.is_some()
    }

    fn note_clip_received_at(&self, created_at: i64) {
        self.newest_clip_at.fetch_max(created_at, Ordering::Relaxed);
    }

    fn catch_up_since(&self) -> i64 {
        let now = chrono::Utc::now().timestamp_millis();
        let newest = self.newest_clip_at.load(Ordering::Relaxed);
        if newest == 0 {
            self.newest_clip_at.store(now, Ordering::Relaxed);
            return now;
        }
        newest
    }
}

#[cfg(test)]
mod tests {
    use super::WebSocketState;

    #[test]
    fn the_first_connection_brings_in_no_old_clips() {
        let opened_at = chrono::Utc::now().timestamp_millis();
        assert!(WebSocketState::default().catch_up_since() >= opened_at);
    }

    #[test]
    fn a_reconnect_asks_for_clips_since_the_newest_one() {
        let connection = WebSocketState::default();
        connection.note_clip_received_at(200);
        connection.note_clip_received_at(100);
        assert_eq!(connection.catch_up_since(), 200);
    }
}
