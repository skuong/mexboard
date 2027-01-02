use std::net::Ipv4Addr;

use serde::{de::DeserializeOwned, Deserialize, Serialize};
use serde_json::Value;
use tauri::AppHandle;

use super::problem::DirectProblem;
use crate::file_transfers::protocol::SealedFileSize;
use crate::websocket::sync_device_id;

pub const ASK_KIND: &str = "direct-files-ask";
pub const DECLINE_KIND: &str = "direct-files-decline";
pub const TRYING_KIND: &str = "direct-files-trying";

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Devices {
    pub from_device_id: String,
    pub to_device_id: String,
}

impl Devices {
    pub fn are_as_named_by_server(&self, app: &AppHandle, sender_named_by_server: &str) -> bool {
        self.from_device_id == sender_named_by_server
            && sync_device_id(app).is_ok_and(|id| id == self.to_device_id)
    }

    pub fn swapped(self) -> Self {
        Self {
            from_device_id: self.to_device_id,
            to_device_id: self.from_device_id,
        }
    }
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DescribedTransfer {
    pub id: String,
    pub sealed_manifest: String,
    pub files: Vec<SealedFileSize>,
}

#[derive(Debug, Deserialize)]
pub struct DirectAsk {
    #[serde(flatten)]
    pub devices: Devices,
    pub transfer: DescribedTransfer,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ReplyToOffer {
    #[serde(flatten)]
    pub devices: Devices,
    pub transfer_id: String,
    problem: Option<String>,
}

impl ReplyToOffer {
    pub fn problem(&self) -> Option<DirectProblem> {
        self.problem.as_deref().and_then(DirectProblem::named)
    }
}

pub fn read<T: DeserializeOwned>(body: &Value, kind: &str) -> Option<T> {
    if body.get("kind")? != kind {
        return None;
    }
    T::deserialize(body)
        .inspect_err(|error| log::warn!("Ignored a direct transfer: {error}"))
        .ok()
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DirectAnswer {
    #[serde(flatten)]
    pub devices: Devices,
    pub transfer_id: String,
    #[serde(flatten)]
    pub decision: DirectDecision,
}

#[derive(Debug, Serialize)]
#[serde(tag = "kind")]
pub enum DirectDecision {
    #[serde(rename = "direct-files-accept")]
    Accept(DirectEndpoint),
    #[serde(rename = "direct-files-decline")]
    Decline,
}

#[derive(Debug, Serialize)]
#[serde(tag = "kind", rename = "direct-files-offer")]
pub struct DirectOffer {
    #[serde(flatten)]
    pub devices: Devices,
    pub transfer: DescribedTransfer,
    #[serde(flatten)]
    pub endpoint: DirectEndpoint,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DirectEndpoint {
    pub addresses: Vec<Ipv4Addr>,
    pub port: u16,
    pub certificate_sha256: String,
    pub token: String,
}

#[cfg(test)]
#[path = "messages_tests.rs"]
mod tests;
