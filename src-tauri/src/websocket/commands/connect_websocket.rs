use crate::clipboard::record_copied_text;
use crate::database::Database;
use crate::websocket::WebSocketState;
use futures_util::StreamExt;
use tauri::http::HeaderValue;
use tauri::{command, AppHandle, Emitter, Manager, State};
use tokio_tungstenite::connect_async;
use tokio_tungstenite::tungstenite::client::IntoClientRequest;
use tokio_tungstenite::tungstenite::Message;

/// Connects to the sync server, replacing any existing connection. Text
/// received from it is saved to the history.
#[command]
#[specta::specta]
pub async fn connect_websocket(
    state: State<'_, WebSocketState>,
    app: AppHandle,
    url_string: String,
    bearer_token: String,
) -> Result<(), String> {
    state.close().await;

    let mut request = url_string
        .into_client_request()
        .map_err(|error| format!("Invalid server URL: {error}"))?;
    let authorization = HeaderValue::from_str(&format!("Bearer {bearer_token}"))
        .map_err(|_| "The session token contains characters that can't be sent".to_string())?;
    request.headers_mut().insert("Authorization", authorization);

    let (socket, _) = connect_async(request)
        .await
        .map_err(|error| format!("Connect failed: {error}"))?;
    let (writer, mut reader) = socket.split();
    *state.writer.lock().await = Some(writer);

    let writer = state.writer.clone();
    let reader_task = tokio::spawn(async move {
        while let Some(message) = reader.next().await {
            match message {
                Ok(Message::Text(text)) => {
                    let text = text.to_string();
                    if let Err(error) = record_copied_text(text.clone(), &app.state::<Database>()) {
                        log::error!("Failed to save text received from the server: {error}");
                    }
                    let _ = app.emit_to("main", "ws::new-clipboard", text);
                }
                // Pings are answered by tungstenite; other frames carry no clipboard text.
                Ok(_) => {}
                Err(error) => {
                    let _ = app.emit("ws-error", error.to_string());
                    break;
                }
            }
        }
        // The server closed the connection or it failed: no longer connected.
        *writer.lock().await = None;
    });
    *state.reader.lock().await = Some(reader_task);

    Ok(())
}
