//! Reads, seals and uploads each file chunk by chunk, then offers the files.

use std::sync::atomic::AtomicBool;
use tauri::{AppHandle, Manager};
use tokio::io::AsyncReadExt;

use super::api::FileTransferApi;
use super::chunk_cipher::{seal_chunk, ChunkPosition, FileKey};
use super::compression_policy::ChunkEncoder;
use super::describe_error::describe_error;
use super::files_to_send::FileToSend;
use super::limits::{count_chunks, FILE_CHUNK_SIZE};
use super::publish::publish;
use super::send_files::end_upload;
use super::state::{is_cancelled, FileTransfersState};
use super::views::OutgoingStatus;

enum UploadStop {
    Cancelled,
    Failed(String),
}

pub async fn upload_files(
    app: &AppHandle,
    api: &FileTransferApi,
    id: &str,
    files: Vec<(FileToSend, FileKey)>,
    cancelled: &AtomicBool,
) {
    for (file_index, (file, key)) in files.iter().enumerate() {
        if let Err(stop) = upload_file(app, api, id, file_index, file, key, cancelled).await {
            let (status, error) = match stop {
                UploadStop::Cancelled => (OutgoingStatus::Cancelled, None),
                UploadStop::Failed(error) => (OutgoingStatus::Failed, Some(error)),
            };
            return end_upload(app, api, id, status, error).await;
        }
    }
    if let Err(error) = api.complete(id).await {
        return end_upload(
            app,
            api,
            id,
            OutgoingStatus::Failed,
            Some(describe_error(&error)),
        )
        .await;
    }
    app.state::<FileTransfersState>()
        .update_outgoing(id, |entry| entry.view.status = OutgoingStatus::Sent);
    publish(app);
}

async fn upload_file(
    app: &AppHandle,
    api: &FileTransferApi,
    id: &str,
    file_index: usize,
    file: &FileToSend,
    key: &FileKey,
    cancelled: &AtomicBool,
) -> Result<(), UploadStop> {
    let changed = || {
        UploadStop::Failed(format!(
            "{} changed or moved while it was being sent.",
            file.name
        ))
    };
    let opened = tokio::fs::File::open(&file.path)
        .await
        .map_err(|_| changed())?;
    // Read no more than the size the manifest names, even if the file grew.
    let mut reader = opened.take(file.size);
    let chunk_count = count_chunks(file.size);
    let mut encoder = ChunkEncoder::new(file.encoding);
    for chunk_index in 0..chunk_count {
        if is_cancelled(cancelled) {
            return Err(UploadStop::Cancelled);
        }
        let mut plaintext = Vec::with_capacity(FILE_CHUNK_SIZE as usize);
        (&mut reader)
            .take(FILE_CHUNK_SIZE)
            .read_to_end(&mut plaintext)
            .await
            .map_err(|_| changed())?;
        let expected = (file.size - chunk_index * FILE_CHUNK_SIZE).min(FILE_CHUNK_SIZE);
        if plaintext.len() as u64 != expected {
            return Err(changed());
        }
        let position = ChunkPosition {
            transfer_id: id,
            file_index,
            chunk_index,
            is_last_chunk: chunk_index + 1 == chunk_count,
        };
        let plaintext_length = plaintext.len() as f64;
        let sealed = seal_chunk(key, position, &encoder.encode(plaintext));
        api.upload_chunk(id, file_index, chunk_index, sealed)
            .await
            .map_err(|error| UploadStop::Failed(describe_error(&error)))?;
        app.state::<FileTransfersState>()
            .update_outgoing(id, |entry| entry.view.sent_bytes += plaintext_length);
        publish(app);
    }
    Ok(())
}
