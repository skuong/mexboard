use crate::websocket::WebSocketState;
use futures_util::SinkExt;
use tauri::{command, State};
use tokio_tungstenite::tungstenite::Message;

#[command]
#[specta::specta]
pub async fn send_text_via_websocket(
    state: State<'_, WebSocketState>,
    message: String,
) -> Result<(), String> {
    let mut writer = state.writer.lock().await;
    let writer = writer.as_mut().ok_or("Not connected")?;
    writer
        .send(Message::text(message))
        .await
        .map_err(|error| error.to_string())
}
