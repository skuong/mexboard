//! Uploads each file chunk by chunk, then offers the files.

use std::sync::atomic::AtomicBool;
use tauri::{AppHandle, Manager};

use super::api::{FileTransferApi, FileTransferApiError};
use super::describe_error::describe_error;
use super::file_sealer::{FileChanged, FileSealer};
use super::publish::publish;
use super::sealed_transfer::SealedTransfer;
use super::state::{is_cancelled, FileTransfersState};
use super::views::OutgoingStatus;

pub enum UploadStop {
    Cancelled,
    Failed(String),
}

impl From<FileTransferApiError> for UploadStop {
    fn from(error: FileTransferApiError) -> Self {
        Self::Failed(describe_error(&error))
    }
}

impl From<FileChanged> for UploadStop {
    fn from(error: FileChanged) -> Self {
        Self::Failed(error.to_string())
    }
}

pub async fn upload_files(
    app: &AppHandle,
    api: &FileTransferApi,
    transfer: &SealedTransfer,
    cancelled: &AtomicBool,
) -> Result<(), UploadStop> {
    for file_index in 0..transfer.files.len() {
        upload_file(app, api, transfer, file_index, cancelled).await?;
    }
    Ok(api.complete(&transfer.id).await?)
}

async fn upload_file(
    app: &AppHandle,
    api: &FileTransferApi,
    transfer: &SealedTransfer,
    file_index: usize,
    cancelled: &AtomicBool,
) -> Result<(), UploadStop> {
    let mut sealer = FileSealer::open(transfer, file_index).await?;
    while !sealer.is_finished() {
        if is_cancelled(cancelled) {
            return Err(UploadStop::Cancelled);
        }
        let chunk = sealer.seal_next_chunk().await?;
        api.upload_chunk(&transfer.id, file_index, chunk.index, chunk.bytes)
            .await?;
        app.state::<FileTransfersState>()
            .update_outgoing(&transfer.id, |entry| {
                entry.view.sent_bytes += chunk.plaintext_length as f64;
            });
        publish(app);
    }
    Ok(())
}

/// Used when an upload can't go on.
pub async fn end_upload(app: &AppHandle, api: &FileTransferApi, id: &str, stop: UploadStop) {
    // Take back what was uploaded, so it doesn't wait on the server.
    if let Err(cancel_error) = api.cancel(id).await {
        log::debug!("Could not remove an unfinished upload: {cancel_error}");
    }
    let (status, error) = match stop {
        UploadStop::Cancelled => (OutgoingStatus::Cancelled, None),
        UploadStop::Failed(error) => (OutgoingStatus::Failed, Some(error)),
    };
    app.state::<FileTransfersState>()
        .update_outgoing(id, |entry| {
            entry.view.status = status;
            entry.view.error = error;
        });
    publish(app);
}
