//! What the server sends and keeps for a transfer. Mirrors the server's
//! file-transfer-protocol.ts in skuong/mexboard.com.

use serde::{Deserialize, Serialize};

/// What the server knows about one file of a transfer.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SealedFileSize {
    /// The total size of the file's sealed chunks, in bytes.
    pub sealed_size: u64,
    pub chunk_count: u64,
}

/// A ready transfer, as the devices it was sent to see it.
#[derive(Clone, Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FileOffer {
    pub id: String,
    pub from_device_id: String,
    /// Names, sizes, types and file keys, sealed with the sync key.
    pub sealed_manifest: String,
    pub files: Vec<SealedFileSize>,
    /// Milliseconds since the epoch.
    pub created_at: i64,
    /// When the server deletes the files.
    pub expires_at: i64,
}

/// How a device finished with an offer.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, specta::Type)]
#[serde(rename_all = "kebab-case")]
pub enum FileOfferOutcome {
    Received,
    Declined,
}
