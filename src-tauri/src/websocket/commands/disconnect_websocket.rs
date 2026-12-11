use crate::websocket::WebSocketState;
use tauri::{command, State};

#[command]
#[specta::specta]
pub async fn disconnect_websocket(state: State<'_, WebSocketState>) -> Result<(), String> {
    state.close().await;
    Ok(())
}
