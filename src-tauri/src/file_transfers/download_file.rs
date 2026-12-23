//! Downloads, opens and saves one received file, chunk by chunk.

use std::path::{Path, PathBuf};
use std::sync::atomic::AtomicBool;
use tauri::{AppHandle, Manager};
use tokio::io::AsyncWriteExt;

use super::api::FileTransferApi;
use super::chunk_cipher::{open_chunk, ChunkPosition};
use super::chunk_compression::{decode_chunk, FileEncoding};
use super::describe_error::describe_error;
use super::limits::{fits_chunk, FILE_CHUNK_SIZE};
use super::partial_path::partial_path_for;
use super::publish::publish;
use super::state::{is_cancelled, FileTransfersState, OfferedFile};
use crate::downloads::free_path_in;

pub enum DownloadStop {
    Cancelled,
    Failed(String),
}

pub struct FileToReceive<'a> {
    pub transfer_id: &'a str,
    pub file_index: usize,
    pub name: &'a str,
    pub size: u64,
    pub offered: &'a OfferedFile,
}

/// Saves the file in `folder` and returns where. A file that is cancelled
/// or fails part way is removed, so no partial file is left behind.
pub async fn download_file(
    app: &AppHandle,
    api: &FileTransferApi,
    folder: &Path,
    file: FileToReceive<'_>,
    cancelled: &AtomicBool,
) -> Result<PathBuf, DownloadStop> {
    let partial_path = partial_path_for(folder, file.transfer_id, file.file_index);
    let result = write_chunks(app, api, &partial_path, &file, cancelled).await;
    if result.is_err() {
        let _ = tokio::fs::remove_file(&partial_path).await;
        return result.map(|_| PathBuf::new());
    }
    let saved_path = free_path_in(folder, file.name);
    tokio::fs::rename(&partial_path, &saved_path)
        .await
        .map_err(|error| {
            DownloadStop::Failed(format!("Mexboard couldn't save {}: {error}", file.name))
        })?;
    Ok(saved_path)
}

async fn write_chunks(
    app: &AppHandle,
    api: &FileTransferApi,
    partial_path: &Path,
    file: &FileToReceive<'_>,
    cancelled: &AtomicBool,
) -> Result<(), DownloadStop> {
    let damaged = || {
        DownloadStop::Failed(format!(
            "{} arrived damaged, so it wasn't saved.",
            file.name
        ))
    };
    let write_failed = |error: std::io::Error| {
        DownloadStop::Failed(format!("Mexboard couldn't save {}: {error}", file.name))
    };
    let mut output = tokio::fs::File::create(partial_path)
        .await
        .map_err(write_failed)?;
    let chunk_count = file.offered.sealed.chunk_count;
    for chunk_index in 0..chunk_count {
        if is_cancelled(cancelled) {
            return Err(DownloadStop::Cancelled);
        }
        let sealed = api
            .download_chunk(file.transfer_id, file.file_index, chunk_index)
            .await
            .map_err(|error| DownloadStop::Failed(describe_error(&error)))?;
        let expected = (file.size - chunk_index * FILE_CHUNK_SIZE).min(FILE_CHUNK_SIZE);
        if !fits_chunk(file.offered.encoding, sealed.len() as u64, expected) {
            return Err(damaged());
        }
        let position = ChunkPosition {
            transfer_id: file.transfer_id,
            file_index: file.file_index,
            chunk_index,
            is_last_chunk: chunk_index + 1 == chunk_count,
        };
        let opened = open_chunk(&file.offered.key, position, &sealed).map_err(|_| damaged())?;
        let plaintext = match file.offered.encoding {
            None => opened,
            Some(FileEncoding::Zstd) => {
                decode_chunk(&opened, expected as usize).map_err(|_| damaged())?
            }
        };
        output.write_all(&plaintext).await.map_err(write_failed)?;
        app.state::<FileTransfersState>()
            .update_incoming(file.transfer_id, |entry| {
                entry.view.received_bytes += plaintext.len() as f64
            });
        publish(app);
    }
    output.flush().await.map_err(write_failed)?;
    Ok(())
}
