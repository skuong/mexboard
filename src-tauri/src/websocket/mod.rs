pub mod commands;
pub use commands::*;

mod device_id;
pub(crate) use device_id::sync_device_id;
mod handle_server_message;
mod protocol;
pub(crate) use protocol::relay_frame;

use futures_util::stream::SplitSink;
use std::sync::atomic::{AtomicI64, Ordering};
use tokio::net::TcpStream;
use tokio::sync::Mutex;
use tokio::task::JoinHandle;
use tokio_tungstenite::tungstenite::protocol::Message;
use tokio_tungstenite::{MaybeTlsStream, WebSocketStream};

type Socket = WebSocketStream<MaybeTlsStream<TcpStream>>;
type Writer = SplitSink<Socket, Message>;

/// The sync server connection, shared as Tauri state. `writer` is `Some`
/// exactly while connected.
#[derive(Default)]
pub struct WebSocketState {
    writer: std::sync::Arc<Mutex<Option<Writer>>>,
    reader: Mutex<Option<JoinHandle<()>>>,
    /// When the newest synced clip was sent (ms since the epoch), so a
    /// reconnect asks only for the clips missed since then. 0 until the first.
    newest_clip_at: AtomicI64,
}

impl WebSocketState {
    /// Stops the reader task and drops the connection.
    async fn close(&self) {
        if let Some(reader) = self.reader.lock().await.take() {
            reader.abort();
        }
        *self.writer.lock().await = None;
    }

    /// Sends one frame to the sync server, or fails when not connected.
    pub(crate) async fn send_frame(&self, frame: String) -> Result<(), String> {
        use futures_util::SinkExt;
        let mut writer = self.writer.lock().await;
        let writer = writer.as_mut().ok_or("Not connected")?;
        writer
            .send(Message::text(frame))
            .await
            .map_err(|error| error.to_string())
    }

    /// Whether sync is connected right now.
    pub async fn is_connected(&self) -> bool {
        self.writer.lock().await.is_some()
    }

    fn note_clip_received_at(&self, created_at: i64) {
        self.newest_clip_at.fetch_max(created_at, Ordering::Relaxed);
    }

    /// Where to start the catch-up: the newest clip seen, or now on the first
    /// connection, so starting the app doesn't re-import old clips.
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
