//! Seals files on this computer and sends them to the chosen devices.

use std::sync::{atomic::AtomicBool, Arc};
use tauri::{AppHandle, Manager};

use super::api::FileTransferApi;
use super::api_routes::NewFileTransfer;
use super::compression_policy::choose_encoding;
use super::describe_error::describe_error;
use super::files_to_send::files_to_send;
use super::publish::publish;
use super::recipient_devices::look_up_recipients;
use super::sealed_transfer::SealedTransfer;
use super::send_directly::{phones_to_offer, restart_progress, send_directly};
use super::state::{is_cancelled, FileTransfersState, OutgoingEntry};
use super::upload_files::{end_upload, upload_files, UploadStop};
use super::views::{OutgoingStatus, OutgoingTransfer, TransferFile};
use crate::sync_encryption::SyncEncryptionState;

/// Starts sending files and returns the transfer's id. Sending goes on in the
/// background, reported as it goes.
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
    let recipients = look_up_recipients(&api.server, &to_device_ids)
        .await
        .unwrap_or_default();
    let can_compress = !recipients.is_empty()
        && recipients
            .iter()
            .all(|device| device.can_receive_compressed_files);
    if can_compress {
        for file in &mut files {
            file.encoding = choose_encoding(&file.path, file.size);
        }
    }
    let transfer = SealedTransfer::new(&sync_key, files);
    let phone_ids = phones_to_offer(app, &recipients);
    if phone_ids.is_empty() {
        // Before returning, so the Send dialog can show why the server refused.
        create_on_server(&api, &transfer, &to_device_ids).await?;
    }

    let id = transfer.id.clone();
    let cancelled = Arc::new(AtomicBool::new(false));
    app.state::<FileTransfersState>()
        .add_outgoing(OutgoingEntry {
            view: outgoing_view(&transfer, to_device_ids.clone()),
            cancelled: cancelled.clone(),
        });
    publish(app);
    let app = app.clone();
    tauri::async_runtime::spawn(async move {
        let sending = Sending {
            app: &app,
            api: &api,
            transfer: Arc::new(transfer),
            cancelled,
        };
        sending.run(to_device_ids, phone_ids).await;
    });
    Ok(id)
}

struct Sending<'a> {
    app: &'a AppHandle,
    api: &'a FileTransferApi,
    transfer: Arc<SealedTransfer>,
    cancelled: Arc<AtomicBool>,
}

impl Sending<'_> {
    async fn run(&self, to_device_ids: Vec<String>, phone_ids: Vec<String>) {
        let sent = if phone_ids.is_empty() {
            self.upload().await
        } else {
            self.send_to_phones_first(to_device_ids, phone_ids).await
        };
        if let Err(stop) = sent {
            return end_upload(self.app, self.api, &self.transfer.id, stop).await;
        }
        self.app
            .state::<FileTransfersState>()
            .update_outgoing(&self.transfer.id, |entry| {
                entry.view.status = OutgoingStatus::Sent;
            });
        publish(self.app);
    }

    async fn send_to_phones_first(
        &self,
        mut to_device_ids: Vec<String>,
        phone_ids: Vec<String>,
    ) -> Result<(), UploadStop> {
        for phone_id in phone_ids {
            let is_settled =
                send_directly(self.app, &self.transfer, &phone_id, &self.cancelled).await;
            if is_cancelled(&self.cancelled) {
                return Err(UploadStop::Cancelled);
            }
            if is_settled {
                to_device_ids.retain(|id| *id != phone_id);
            }
        }
        if to_device_ids.is_empty() {
            return Ok(());
        }
        restart_progress(self.app, &self.transfer.id, false);
        create_on_server(self.api, &self.transfer, &to_device_ids)
            .await
            .map_err(UploadStop::Failed)?;
        self.upload().await
    }

    async fn upload(&self) -> Result<(), UploadStop> {
        upload_files(self.app, self.api, &self.transfer, &self.cancelled).await
    }
}

async fn create_on_server(
    api: &FileTransferApi,
    transfer: &SealedTransfer,
    to_device_ids: &[String],
) -> Result<(), String> {
    api.create(NewFileTransfer {
        id: &transfer.id,
        sealed_manifest: &transfer.sealed_manifest,
        files: &transfer.sealed_sizes,
        to_device_ids,
    })
    .await
    .map_err(|error| describe_error(&error))
}

fn outgoing_view(transfer: &SealedTransfer, to_device_ids: Vec<String>) -> OutgoingTransfer {
    let files = || transfer.files.iter().map(|keyed| &keyed.file);
    OutgoingTransfer {
        id: transfer.id.clone(),
        to_device_ids,
        files: files()
            .map(|file| TransferFile {
                name: file.name.clone(),
                size: file.size as f64,
                mime_type: file.mime_type.into(),
            })
            .collect(),
        total_bytes: files().map(|file| file.size as f64).sum(),
        sent_bytes: 0.0,
        status: OutgoingStatus::Uploading,
        is_direct: false,
        deliveries: vec![],
        error: None,
        started_at: chrono::Utc::now().timestamp_millis() as f64,
    }
}
