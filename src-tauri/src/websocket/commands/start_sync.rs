use crate::sync_encryption::server_api::SyncServer;
use crate::websocket::WebSocketState;
use tauri::{command, AppHandle, State};

#[command]
#[specta::specta]
pub async fn start_sync(
    state: State<'_, WebSocketState>,
    app: AppHandle,
    websocket_url: String,
    server: SyncServer,
) -> Result<(), String> {
    state.start_sync(app, websocket_url, server).await
}
