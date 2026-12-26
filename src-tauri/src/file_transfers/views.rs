//! What the window is shown about transfers. File keys never leave Rust.

use serde::Serialize;

use super::protocol::FileOfferOutcome;

/// One file of a transfer. Sizes are in bytes.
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
    /// Waiting for the user to download or decline it.
    Offered,
    Downloading,
    Received,
    Failed,
    /// The sender took it back, or the server deleted it.
    Withdrawn,
}

#[derive(Clone, Debug, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct Delivery {
    pub device_id: String,
    pub outcome: FileOfferOutcome,
}

/// Files this computer is sending.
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
    /// Why it failed, in words the window can show.
    pub error: Option<String>,
    /// Milliseconds since the epoch.
    pub started_at: f64,
}

/// Files another device sent to this computer.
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
    /// Where each received file was saved, in the order of `files`.
    pub saved_paths: Vec<String>,
    pub error: Option<String>,
    /// Milliseconds since the epoch.
    pub sent_at: f64,
    /// When the server deletes the files.
    pub expires_at: f64,
}

/// Every transfer since Mexboard opened, newest first.
#[derive(Clone, Debug, Default, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct FileTransfers {
    pub outgoing: Vec<OutgoingTransfer>,
    pub incoming: Vec<IncomingTransfer>,
}
