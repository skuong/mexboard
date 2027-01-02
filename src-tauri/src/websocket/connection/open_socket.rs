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

const LONGEST_OPENING: Duration = Duration::from_secs(15);
const LARGEST_FRAME_BYTES: usize = 64 * 1024 * 1024;

pub type Socket = WebSocketStream<MaybeTlsStream<TcpStream>>;

pub struct SocketAddress {
    pub server_url: String,
    pub bearer_token: String,
    pub device_id: String,
}

pub async fn open_socket(address: &SocketAddress) -> Result<Socket, ConnectionEnd> {
    let request = connection_request(address).map_err(ConnectionEnd::Lost)?;
    let config = WebSocketConfig::default().max_frame_size(Some(LARGEST_FRAME_BYTES));
    let opening = connect_async_with_config(request, Some(config), false);
    match timeout(LONGEST_OPENING, opening).await {
        Ok(Ok((socket, _))) => Ok(socket),
        Ok(Err(Error::Http(response))) if response.status() == StatusCode::UNAUTHORIZED => {
            Err(ConnectionEnd::SignInEnded)
        }
        Ok(Err(error)) => Err(ConnectionEnd::Lost(error.to_string())),
        Err(_) => Err(ConnectionEnd::Lost("the server didn't answer".into())),
    }
}

fn connection_request(address: &SocketAddress) -> Result<Request, String> {
    let url = format!(
        "{}/ws?deviceId={}&protocol=json&supports=sealed-clips",
        address.server_url.trim_end_matches('/'),
        address.device_id
    );
    let mut request = url
        .into_client_request()
        .map_err(|error| format!("Invalid server URL: {error}"))?;
    let authorization = HeaderValue::from_str(&format!("Bearer {}", address.bearer_token))
        .map_err(|_| "The session token contains characters that can't be sent".to_string())?;
    request.headers_mut().insert("Authorization", authorization);
    Ok(request)
}
