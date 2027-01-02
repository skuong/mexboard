use std::time::Duration;

use tauri::http::{HeaderValue, StatusCode};
use tokio::net::TcpStream;
use tokio::time::timeout;
use tokio_tungstenite::tungstenite::client::IntoClientRequest;
use tokio_tungstenite::tungstenite::handshake::client::Request;
use tokio_tungstenite::tungstenite::protocol::WebSocketConfig;
use tokio_tungstenite::tungstenite::Error;
use tokio_tungstenite::{connect_async_with_config, MaybeTlsStream, WebSocketStream};

use super::connection_end::ConnectionEnd;

const MAX_CONNECTING_TIME: Duration = Duration::from_secs(15);
const MAX_MESSAGE_BYTES: usize = 64 * 1024 * 1024;

pub type Socket = WebSocketStream<MaybeTlsStream<TcpStream>>;

pub struct ServerAddress {
    pub websocket_url: String,
    pub session_token: String,
    pub device_id: String,
}

pub async fn open_socket(server: &ServerAddress) -> Result<Socket, ConnectionEnd> {
    let request = connection_request(server).map_err(ConnectionEnd::lost)?;
    let config = WebSocketConfig::default().max_frame_size(Some(MAX_MESSAGE_BYTES));
    let connecting = connect_async_with_config(request, Some(config), false);

    match timeout(MAX_CONNECTING_TIME, connecting).await {
        Ok(Ok((socket, _response))) => Ok(socket),
        Ok(Err(error)) if is_sign_in_refused(&error) => Err(ConnectionEnd::SignInEnded),
        Ok(Err(error)) => Err(ConnectionEnd::lost(error)),
        Err(_) => Err(ConnectionEnd::lost("the server didn't answer")),
    }
}

fn is_sign_in_refused(error: &Error) -> bool {
    matches!(error, Error::Http(response) if response.status() == StatusCode::UNAUTHORIZED)
}

fn connection_request(server: &ServerAddress) -> Result<Request, String> {
    let url = format!(
        "{}/ws?deviceId={}&protocol=json&supports=sealed-clips",
        server.websocket_url.trim_end_matches('/'),
        server.device_id
    );
    let mut request = url
        .into_client_request()
        .map_err(|error| format!("Invalid server URL: {error}"))?;
    let authorization = HeaderValue::from_str(&format!("Bearer {}", server.session_token))
        .map_err(|_| "The session token contains characters that can't be sent".to_string())?;
    request.headers_mut().insert("Authorization", authorization);
    Ok(request)
}
