//! Seals files on this computer and uploads them for the chosen devices.

use std::sync::{atomic::AtomicBool, Arc};
use tauri::{AppHandle, Manager};

use super::api::FileTransferApi;
use super::api_routes::NewFileTransfer;
use super::chunk_cipher::generate_file_key;
use super::compression_policy::choose_encoding;
use super::describe_error::describe_error;
use super::files_to_send::{files_to_send, FileToSend};
use super::limits::{count_chunks, largest_sealed_size_of};
use super::manifest::{seal_manifest, FileManifest, ManifestFile};
use super::protocol::SealedFileSize;
use super::publish::publish;
use super::recipient_devices::every_recipient_opens_compressed;
use super::state::{FileTransfersState, OutgoingEntry};
use super::transfer_id::new_transfer_id;
use super::upload_files::upload_files;
use super::views::{OutgoingStatus, OutgoingTransfer, TransferFile};
use crate::sync_encryption::base64url;
use crate::sync_encryption::SyncEncryptionState;

/// Starts sending files and returns the transfer's id once the server has
/// accepted it. The upload goes on in the background, reported as it goes.
pub async fn send_files(
    app: &AppHandle,
    paths: Vec<String>,
    to_device_ids: Vec<String>,
) -> Result<String, String> {
    let api = app
        .state::<FileTransfersState>()
        .api()
        .ok_or("Connect to sync to send files.")?;
    let sync_key = app
        .state::<SyncEncryptionState>()
        .usable_key()
        .ok_or("Turn on end-to-end encryption to send files.")?;
    if to_device_ids.is_empty() {
        return Err("Pick a device to send to.".into());
    }
    let mut files = files_to_send(paths).await?;
    if every_recipient_opens_compressed(&api.server, &to_device_ids).await {
        for file in &mut files {
            file.encoding = choose_encoding(&file.path, file.size);
        }
    }

    let keys: Vec<_> = files.iter().map(|_| generate_file_key()).collect();
    let manifest = FileManifest::new(
        files
            .iter()
            .zip(&keys)
            .map(|(file, key)| ManifestFile {
                name: file.name.clone(),
                size: file.size,
                mime_type: file.mime_type.into(),
                key: base64url::encode(key),
                encoding: file.encoding,
            })
            .collect(),
    );
    let sealed_sizes: Vec<SealedFileSize> = files
        .iter()
        .map(|file| SealedFileSize {
            sealed_size: largest_sealed_size_of(file.size, file.encoding),
            chunk_count: count_chunks(file.size),
        })
        .collect();
    let id = new_transfer_id();
    api.create(NewFileTransfer {
        id: &id,
        sealed_manifest: &seal_manifest(&sync_key, &manifest),
        files: &sealed_sizes,
        to_device_ids: &to_device_ids,
    })
    .await
    .map_err(|error| describe_error(&error))?;

    let cancelled = Arc::new(AtomicBool::new(false));
    app.state::<FileTransfersState>()
        .add_outgoing(OutgoingEntry {
            view: outgoing_view(&id, &files, to_device_ids),
            cancelled: cancelled.clone(),
        });
    publish(app);
    let (app, transfer_id) = (app.clone(), id.clone());
    tauri::async_runtime::spawn(async move {
        upload_files(
            &app,
            &api,
            &transfer_id,
            files.into_iter().zip(keys).collect(),
            &cancelled,
        )
        .await;
    });
    Ok(id)
}

fn outgoing_view(id: &str, files: &[FileToSend], to_device_ids: Vec<String>) -> OutgoingTransfer {
    OutgoingTransfer {
        id: id.into(),
        to_device_ids,
        files: files
            .iter()
            .map(|file| TransferFile {
                name: file.name.clone(),
                size: file.size as f64,
                mime_type: file.mime_type.into(),
            })
            .collect(),
        total_bytes: files.iter().map(|file| file.size as f64).sum(),
        sent_bytes: 0.0,
        status: OutgoingStatus::Uploading,
        deliveries: vec![],
        error: None,
        started_at: chrono::Utc::now().timestamp_millis() as f64,
    }
}

/// Used by `upload_files` when it can't go on.
pub(super) async fn end_upload(
    app: &AppHandle,
    api: &FileTransferApi,
    id: &str,
    status: OutgoingStatus,
    error: Option<String>,
) {
    // Take back what was uploaded, so it doesn't wait on the server.
    if let Err(cancel_error) = api.cancel(id).await {
        log::debug!("Could not remove an unfinished upload: {cancel_error}");
    }
    app.state::<FileTransfersState>()
        .update_outgoing(id, |entry| {
            entry.view.status = status;
            entry.view.error = error;
        });
    publish(app);
}
