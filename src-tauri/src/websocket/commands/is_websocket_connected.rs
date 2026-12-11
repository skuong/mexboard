use crate::websocket::WebSocketState;
use tauri::{command, State};

#[command]
#[specta::specta]
pub async fn is_websocket_connected(state: State<'_, WebSocketState>) -> Result<bool, String> {
    Ok(state.writer.lock().await.is_some())
}
