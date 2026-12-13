//! The key request routes: a new device asks, another approves or denies.

use reqwest::{Method, StatusCode};
use serde::Deserialize;
use serde_json::json;

use super::server_api::{KeyRequest, KeyRequestAnswer, SyncServer};

#[derive(Deserialize)]
struct KeyRequestList {
    requests: Vec<KeyRequest>,
}

const BASE: &str = "/api/sync-encryption/key-requests";

impl SyncServer {
    pub async fn create_key_request(
        &self,
        device_name: &str,
        public_key: &str,
    ) -> Result<KeyRequest, String> {
        let body = Some(json!({ "deviceName": device_name, "publicKey": public_key }));
        match self.call::<KeyRequest>(Method::POST, BASE, body).await? {
            (StatusCode::CREATED, Some(request)) => Ok(request),
            (StatusCode::TOO_MANY_REQUESTS, _) => {
                Err("Too many devices are waiting for approval".into())
            }
            (status, _) => Err(format!("Could not ask for the key ({status})")),
        }
    }

    pub async fn list_key_requests(&self) -> Result<Vec<KeyRequest>, String> {
        match self.call::<KeyRequestList>(Method::GET, BASE, None).await? {
            (status, Some(list)) if status.is_success() => Ok(list.requests),
            (status, _) => Err(format!("Could not list key requests ({status})")),
        }
    }

    pub async fn approve_key_request(&self, id: &str, sealed_key: &str) -> Result<(), String> {
        let body = Some(json!({ "sealedKey": sealed_key }));
        self.expect_no_content(&format!("{BASE}/{id}/approve"), body)
            .await
    }

    pub async fn deny_key_request(&self, id: &str) -> Result<(), String> {
        self.expect_no_content(&format!("{BASE}/{id}/deny"), None)
            .await
    }

    /// None once the request has expired or its answer was already taken.
    pub async fn take_key_request_answer(
        &self,
        id: &str,
    ) -> Result<Option<KeyRequestAnswer>, String> {
        match self
            .call::<KeyRequestAnswer>(Method::GET, &format!("{BASE}/{id}/answer"), None)
            .await?
        {
            (StatusCode::NOT_FOUND, _) => Ok(None),
            (status, Some(answer)) if status.is_success() => Ok(Some(answer)),
            (status, _) => Err(format!("Could not check the key request ({status})")),
        }
    }

    async fn expect_no_content(
        &self,
        path: &str,
        body: Option<serde_json::Value>,
    ) -> Result<(), String> {
        match self
            .call::<serde_json::Value>(Method::POST, path, body)
            .await?
            .0
        {
            StatusCode::NO_CONTENT => Ok(()),
            StatusCode::NOT_FOUND => Err("That request has expired or was already answered".into()),
            status => Err(format!("The server refused ({status})")),
        }
    }
}
