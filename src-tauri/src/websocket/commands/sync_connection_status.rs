use crate::websocket::{ConnectionStatus, WebSocketState};
use tauri::{command, State};

#[command]
#[specta::specta]
pub fn sync_connection_status(state: State<'_, WebSocketState>) -> ConnectionStatus {
    state.status()
}
