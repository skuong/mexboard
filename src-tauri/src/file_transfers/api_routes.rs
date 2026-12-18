//! The server's file transfer routes, one method each.

use reqwest::Method;
use serde::Deserialize;
use serde_json::json;

use super::api::{FileTransferApi, FileTransferApiError};
use super::protocol::{FileOffer, FileOfferOutcome, SealedFileSize};

#[derive(Deserialize)]
struct OffersBody {
    offers: Vec<FileOffer>,
}

pub struct NewFileTransfer<'a> {
    pub id: &'a str,
    pub sealed_manifest: &'a str,
    pub files: &'a [SealedFileSize],
    pub to_device_ids: &'a [String],
}

impl FileTransferApi {
    pub async fn create(&self, transfer: NewFileTransfer<'_>) -> Result<(), FileTransferApiError> {
        let body = json!({
            "id": transfer.id,
            "sealedManifest": transfer.sealed_manifest,
            "files": transfer.files,
            "toDeviceIds": transfer.to_device_ids,
        });
        self.send_json(Method::POST, "", body).await.map(drop)
    }

    pub async fn upload_chunk(
        &self,
        transfer_id: &str,
        file_index: usize,
        chunk_index: u64,
        sealed: Vec<u8>,
    ) -> Result<(), FileTransferApiError> {
        let request = self
            .request(
                Method::PUT,
                &chunk_path(transfer_id, file_index, chunk_index),
            )
            .header("Content-Type", "application/octet-stream")
            .body(sealed);
        Self::send(request).await.map(drop)
    }

    /// Offers the uploaded files to the chosen devices.
    pub async fn complete(&self, transfer_id: &str) -> Result<(), FileTransferApiError> {
        let path = format!("/{transfer_id}/complete");
        self.send_json(Method::POST, &path, json!({}))
            .await
            .map(drop)
    }

    /// Stops an upload, or takes back files the devices haven't received yet.
    pub async fn cancel(&self, transfer_id: &str) -> Result<(), FileTransferApiError> {
        Self::send(self.request(Method::DELETE, &format!("/{transfer_id}")))
            .await
            .map(drop)
    }

    /// Files sent to this computer that it hasn't received or declined yet.
    pub async fn list_offers(&self) -> Result<Vec<FileOffer>, FileTransferApiError> {
        let response = Self::send(self.request(Method::GET, "")).await?;
        let text = response
            .text()
            .await
            .map_err(|error| FileTransferApiError::Network(error.to_string()))?;
        let body: OffersBody = serde_json::from_str(&text)
            .map_err(|error| FileTransferApiError::Network(error.to_string()))?;
        Ok(body.offers)
    }

    pub async fn download_chunk(
        &self,
        transfer_id: &str,
        file_index: usize,
        chunk_index: u64,
    ) -> Result<Vec<u8>, FileTransferApiError> {
        let request = self.request(
            Method::GET,
            &chunk_path(transfer_id, file_index, chunk_index),
        );
        let response = Self::send(request).await?;
        let bytes = response
            .bytes()
            .await
            .map_err(|error| FileTransferApiError::Network(error.to_string()))?;
        Ok(bytes.to_vec())
    }

    pub async fn finish_offer(
        &self,
        transfer_id: &str,
        outcome: FileOfferOutcome,
    ) -> Result<(), FileTransferApiError> {
        let path = format!("/{transfer_id}/done");
        self.send_json(Method::POST, &path, json!({ "outcome": outcome }))
            .await
            .map(drop)
    }
}

/// Transfer ids are UUIDs, so they need no escaping in a path.
fn chunk_path(transfer_id: &str, file_index: usize, chunk_index: u64) -> String {
    format!("/{transfer_id}/files/{file_index}/chunks/{chunk_index}")
}
