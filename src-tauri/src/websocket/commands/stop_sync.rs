use crate::websocket::WebSocketState;
use tauri::{command, AppHandle, State};

#[command]
#[specta::specta]
pub async fn stop_sync(state: State<'_, WebSocketState>, app: AppHandle) -> Result<(), String> {
    state.stop_sync(&app).await;
    Ok(())
}
