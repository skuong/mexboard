//! Calls to the sync server's end-to-end encryption routes. The server only
//! ever sees key ids, public keys and sealed keys, never the sync key.

use reqwest::{Method, StatusCode};
use serde::{de::DeserializeOwned, Deserialize, Serialize};
use serde_json::{json, Value};
use std::sync::LazyLock;
use std::time::Duration;

static HTTP: LazyLock<reqwest::Client> = LazyLock::new(|| {
    reqwest::Client::builder()
        .timeout(Duration::from_secs(15))
        .build()
        .expect("a client with only a timeout set always builds")
});

/// Where the sync server is and how to sign in to it, passed in by the app.
#[derive(Clone, Deserialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct SyncServer {
    pub api_base_url: String,
    pub session_token: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct KeyIdResponse {
    pub key_id: Option<String>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct KeyRequestAnswer {
    pub status: String,
    pub sealed_key: Option<String>,
}

#[derive(Clone, Debug, Deserialize, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct KeyRequest {
    pub id: String,
    pub device_name: String,
    pub public_key: String,
    pub expires_at: f64,
}

impl SyncServer {
    /// Sends a request and returns the status with the parsed body, if any.
    pub async fn call<T: DeserializeOwned>(
        &self,
        method: Method,
        path: &str,
        body: Option<Value>,
    ) -> Result<(StatusCode, Option<T>), String> {
        let url = format!("{}{path}", self.api_base_url.trim_end_matches('/'));
        let mut request = HTTP.request(method, url).bearer_auth(&self.session_token);
        if let Some(body) = body {
            request = request
                .header("Content-Type", "application/json")
                .body(body.to_string());
        }
        let response = request.send().await.map_err(|error| error.to_string())?;
        let status = response.status();
        let text = response.text().await.map_err(|error| error.to_string())?;
        Ok((status, serde_json::from_str(&text).ok()))
    }

    pub async fn account_key_id(&self) -> Result<Option<String>, String> {
        let (status, body) = self
            .call::<KeyIdResponse>(Method::GET, "/api/sync-encryption", None)
            .await?;
        match (status.is_success(), body) {
            (true, Some(body)) => Ok(body.key_id),
            _ => Err(format!("Could not read the encryption setting ({status})")),
        }
    }

    /// Turns encryption on with this key id unless another device already did.
    /// Returns the account's key id either way.
    pub async fn turn_on_encryption_if_off(&self, key_id: &str) -> Result<String, String> {
        let body = Some(json!({ "keyId": key_id }));
        let (status, response) = self
            .call::<KeyIdResponse>(Method::POST, "/api/sync-encryption", body)
            .await?;
        match response.and_then(|response| response.key_id) {
            Some(account_key_id) if status.is_success() || status == StatusCode::CONFLICT => {
                Ok(account_key_id)
            }
            _ => Err(format!("Could not turn on encryption ({status})")),
        }
    }
}
