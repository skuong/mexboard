pub mod commands;
pub use commands::*;

use futures_util::stream::SplitSink;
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
}

impl WebSocketState {
    /// Stops the reader task and drops the connection.
    async fn close(&self) {
        if let Some(reader) = self.reader.lock().await.take() {
            reader.abort();
        }
        *self.writer.lock().await = None;
    }
}
