use serde::Serialize;

use super::direct::DirectProblem;
use super::protocol::FileOfferOutcome;

#[derive(Clone, Debug, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct TransferFile {
    pub name: String,
    pub size: f64,
    pub mime_type: String,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, specta::Type)]
#[serde(rename_all = "kebab-case")]
pub enum OutgoingStatus {
    Uploading,
    Sent,
    Failed,
    Cancelled,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, specta::Type)]
#[serde(rename_all = "kebab-case")]
pub enum IncomingStatus {
    Offered,
    Downloading,
    Received,
    Failed,
    Withdrawn,
}

#[derive(Clone, Debug, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct Delivery {
    pub device_id: String,
    pub outcome: FileOfferOutcome,
}

#[derive(Clone, Debug, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct DirectFailure {
    pub device_id: String,
    pub problem: DirectProblem,
}

#[derive(Clone, Debug, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct OutgoingTransfer {
    pub id: String,
    pub to_device_ids: Vec<String>,
    pub files: Vec<TransferFile>,
    pub total_bytes: f64,
    pub sent_bytes: f64,
    pub status: OutgoingStatus,
    pub is_direct: bool,
    pub deliveries: Vec<Delivery>,
    pub direct_failures: Vec<DirectFailure>,
    pub error: Option<String>,
    pub started_at: f64,
}

#[derive(Clone, Debug, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct IncomingTransfer {
    pub id: String,
    pub from_device_id: String,
    pub files: Vec<TransferFile>,
    pub total_bytes: f64,
    pub received_bytes: f64,
    pub status: IncomingStatus,
    pub is_direct: bool,
    pub saved_paths: Vec<String>,
    pub error: Option<String>,
    pub sent_at: f64,
    pub expires_at: f64,
}

#[derive(Clone, Debug, Default, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct FileTransfers {
    pub outgoing: Vec<OutgoingTransfer>,
    pub incoming: Vec<IncomingTransfer>,
}
