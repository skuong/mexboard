//! Calls to the server's /api/file-transfers routes. The server only stores
//! and passes on sealed bytes.

use reqwest::{Method, RequestBuilder, Response};
use serde::Deserialize;
use serde_json::Value;
use std::sync::LazyLock;
use std::time::Duration;

use crate::sync_encryption::server_api::SyncServer;

/// A chunk is up to 4 MiB, so allow far longer than the encryption routes' 15 seconds.
static HTTP: LazyLock<reqwest::Client> = LazyLock::new(|| {
    reqwest::Client::builder()
        .timeout(Duration::from_secs(120))
        .build()
        .expect("a client with only a timeout set always builds")
});

/// Why the server turned a request down, as its `reason` names it.
#[derive(Debug, thiserror::Error)]
pub enum FileTransferApiError {
    #[error("the server could not be reached: {0}")]
    Network(String),
    #[error("the server refused the request ({status}): {reason}")]
    Refused { status: u16, reason: String },
}

#[derive(Deserialize)]
struct RefusalBody {
    reason: Option<String>,
}

/// Who is asking: the signed-in session, and which device this computer is.
#[derive(Clone)]
pub struct FileTransferApi {
    pub server: SyncServer,
    pub device_id: String,
}

impl FileTransferApi {
    pub(super) fn request(&self, method: Method, path: &str) -> RequestBuilder {
        let base = self.server.api_base_url.trim_end_matches('/');
        HTTP.request(method, format!("{base}/api/file-transfers{path}"))
            .bearer_auth(&self.server.session_token)
            .header("X-Mexboard-Device-Id", &self.device_id)
    }

    pub(super) async fn send(request: RequestBuilder) -> Result<Response, FileTransferApiError> {
        let response = request
            .send()
            .await
            .map_err(|error| FileTransferApiError::Network(error.to_string()))?;
        if response.status().is_success() {
            return Ok(response);
        }
        let status = response.status().as_u16();
        let text = response.text().await.unwrap_or_default();
        let reason = serde_json::from_str::<RefusalBody>(&text)
            .ok()
            .and_then(|body| body.reason)
            .unwrap_or_else(|| "unknown".into());
        Err(FileTransferApiError::Refused { status, reason })
    }

    pub(super) async fn send_json(
        &self,
        method: Method,
        path: &str,
        body: Value,
    ) -> Result<Response, FileTransferApiError> {
        let request = self
            .request(method, path)
            .header("Content-Type", "application/json")
            .body(body.to_string());
        Self::send(request).await
    }
}
