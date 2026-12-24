use crate::websocket::device_id::sync_device_id;
use crate::websocket::handle_server_message::handle_server_message;
use crate::websocket::protocol::hello_frame;
use crate::websocket::WebSocketState;
use futures_util::{SinkExt, StreamExt};
use tauri::http::HeaderValue;
use tauri::{command, AppHandle, Emitter, State};
use tokio_tungstenite::connect_async;
use tokio_tungstenite::tungstenite::client::IntoClientRequest;
use tokio_tungstenite::tungstenite::Message;

/// Connects to the sync server (`server_url` is its ws:// or wss:// base),
/// replacing any existing connection. Uses the JSON protocol and says this
/// app can open end-to-end encrypted clips.
#[command]
#[specta::specta]
pub async fn connect_websocket(
    state: State<'_, WebSocketState>,
    app: AppHandle,
    server_url: String,
    bearer_token: String,
) -> Result<(), String> {
    state.close().await;

    let device_id = sync_device_id(&app)?;
    let url = format!(
        "{}/ws?deviceId={device_id}&protocol=json&supports=sealed-clips",
        server_url.trim_end_matches('/')
    );
    let mut request = url
        .into_client_request()
        .map_err(|error| format!("Invalid server URL: {error}"))?;
    let authorization = HeaderValue::from_str(&format!("Bearer {bearer_token}"))
        .map_err(|_| "The session token contains characters that can't be sent".to_string())?;
    request.headers_mut().insert("Authorization", authorization);

    let (socket, _) = connect_async(request)
        .await
        .map_err(|error| format!("Connect failed: {error}"))?;
    let (mut writer, mut reader) = socket.split();
    writer
        .send(Message::text(hello_frame(state.catch_up_since())))
        .await
        .map_err(|error| format!("Connect failed: {error}"))?;
    *state.writer.lock().await = Some(writer);

    let writer = state.writer.clone();
    let reader_task = tokio::spawn(async move {
        while let Some(message) = reader.next().await {
            match message {
                Ok(Message::Text(frame)) => handle_server_message(&app, &frame).await,
                // Pings are answered by tungstenite; other frames carry no messages.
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
