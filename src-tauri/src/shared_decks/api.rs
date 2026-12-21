//! Calls to the server's /api/shared-decks routes, and what every call shares.
//! Sharing keys are in api_sharing_keys.rs, versions and members in api_versions.rs.

use reqwest::{Method, RequestBuilder, Response};
use serde::de::DeserializeOwned;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::sync::LazyLock;
use std::time::Duration;

use super::api_types::*;
use crate::sync_encryption::server_api::SyncServer;

/// A chunk is up to 4 MiB, so allow far longer than small JSON calls need.
static HTTP: LazyLock<reqwest::Client> = LazyLock::new(|| {
    reqwest::Client::builder()
        .timeout(Duration::from_secs(120))
        .build()
        .expect("a client with only a timeout set always builds")
});

#[derive(Deserialize)]
struct RefusalBody {
    error: Option<String>,
}

pub struct SharedDecksApi<'a> {
    pub server: &'a SyncServer,
}

impl SharedDecksApi<'_> {
    pub(super) fn request(&self, method: Method, path: &str) -> RequestBuilder {
        let base = self.server.api_base_url.trim_end_matches('/');
        HTTP.request(method, format!("{base}/api{path}"))
            .bearer_auth(&self.server.session_token)
    }

    pub(super) async fn send(request: RequestBuilder) -> Result<Response, String> {
        let response = request
            .send()
            .await
            .map_err(|error| format!("Mexboard's server could not be reached: {error}"))?;
        if response.status().is_success() {
            return Ok(response);
        }
        let status = response.status();
        let text = response.text().await.unwrap_or_default();
        let body = serde_json::from_str::<RefusalBody>(&text)
            .ok()
            .and_then(|body| body.error);
        Err(body.unwrap_or_else(|| format!("The server refused the request ({status})")))
    }

    pub(super) async fn json<T: DeserializeOwned>(request: RequestBuilder) -> Result<T, String> {
        let text = Self::send(request)
            .await?
            .text()
            .await
            .map_err(|error| error.to_string())?;
        serde_json::from_str(&text)
            .map_err(|error| format!("The server sent an unexpected reply: {error}"))
    }

    pub async fn create_deck(&self) -> Result<String, String> {
        let body: Value = Self::json(self.request(Method::POST, "/shared-decks")).await?;
        body["deckId"]
            .as_str()
            .map(str::to_owned)
            .ok_or_else(|| "The server sent no deck id".into())
    }

    pub async fn list_decks(&self) -> Result<Vec<DeckSummary>, String> {
        #[derive(Deserialize)]
        struct Body {
            decks: Vec<DeckSummary>,
        }
        Ok(
            Self::json::<Body>(self.request(Method::GET, "/shared-decks"))
                .await?
                .decks,
        )
    }

    pub async fn deck_details(&self, deck_id: &str) -> Result<DeckDetailsResponse, String> {
        Self::json(self.request(Method::GET, &format!("/shared-decks/{deck_id}"))).await
    }

    pub async fn mark_opened(&self, deck_id: &str) -> Result<(), String> {
        Self::send(self.request(Method::POST, &format!("/shared-decks/{deck_id}/opened")))
            .await
            .map(drop)
    }

    /// Deletes the deck when the caller owns it; otherwise the caller leaves it.
    pub async fn delete_or_leave(&self, deck_id: &str) -> Result<(), String> {
        Self::send(self.request(Method::DELETE, &format!("/shared-decks/{deck_id}")))
            .await
            .map(drop)
    }
}

/// Attaches a JSON body. reqwest's own `json` needs a feature this app leaves off.
pub(super) fn with_json(request: RequestBuilder, body: &impl Serialize) -> RequestBuilder {
    let text = serde_json::to_string(body).expect("these request bodies always serialize");
    request
        .header("Content-Type", "application/json")
        .body(text)
}
