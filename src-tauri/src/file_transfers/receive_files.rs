//! Downloads an offered transfer into the received files folder.

use std::sync::atomic::Ordering;
use tauri::{AppHandle, Manager};

use super::download_file::{download_file, DownloadStop, FileToReceive};
use super::protocol::FileOfferOutcome;
use super::publish::publish;
use super::state::FileTransfersState;
use super::views::IncomingStatus;
use crate::downloads::received_files_folder;

/// Downloads every file of an offer, then tells the sender they arrived.
/// Cancelling puts the offer back as it was, so it can be downloaded later.
pub async fn receive_files(app: &AppHandle, id: &str) -> Result<(), String> {
    let state = app.state::<FileTransfersState>();
    let api = state.api().ok_or("Connect to sync to download files.")?;
    let (names, sizes, offered, cancelled) = state
        .update_incoming(id, |entry| {
            if !matches!(
                entry.view.status,
                IncomingStatus::Offered | IncomingStatus::Failed
            ) {
                return None;
            }
            entry.view.status = IncomingStatus::Downloading;
            entry.view.received_bytes = 0.0;
            entry.view.error = None;
            entry.cancelled.store(false, Ordering::Relaxed);
            let names: Vec<String> = entry
                .view
                .files
                .iter()
                .map(|file| file.name.clone())
                .collect();
            let sizes: Vec<u64> = entry
                .view
                .files
                .iter()
                .map(|file| file.size as u64)
                .collect();
            Some((names, sizes, entry.files.clone(), entry.cancelled.clone()))
        })
        .flatten()
        .ok_or("These files are already downloading or gone.")?;
    publish(app);

    let folder = received_files_folder(app)?;
    tokio::fs::create_dir_all(&folder)
        .await
        .map_err(|error| format!("Mexboard couldn't make {}: {error}", folder.display()))?;
    let mut saved_paths = Vec::with_capacity(names.len());
    for (file_index, ((name, size), offered)) in names.iter().zip(sizes).zip(&offered).enumerate() {
        let file = FileToReceive {
            transfer_id: id,
            file_index,
            name,
            size,
            offered,
        };
        match download_file(app, &api, &folder, file, &cancelled).await {
            Ok(path) => saved_paths.push(path.to_string_lossy().into_owned()),
            Err(stop) => {
                remove_saved(&saved_paths).await;
                let (status, error) = match stop {
                    DownloadStop::Cancelled => (IncomingStatus::Offered, None),
                    DownloadStop::Failed(error) => (IncomingStatus::Failed, Some(error)),
                };
                state.update_incoming(id, |entry| {
                    // A sender's take-back also cancels; keep showing that it was taken back.
                    if entry.view.status != IncomingStatus::Withdrawn {
                        entry.view.status = status;
                    }
                    entry.view.received_bytes = 0.0;
                    entry.view.error = error.clone();
                });
                publish(app);
                return error.map_or(Ok(()), Err);
            }
        }
    }

    state.update_incoming(id, |entry| {
        entry.view.status = IncomingStatus::Received;
        entry.view.saved_paths = saved_paths;
    });
    publish(app);
    if let Err(error) = api.finish_offer(id, FileOfferOutcome::Received).await {
        log::warn!("Could not tell the server the files arrived: {error}");
    }
    Ok(())
}

/// A transfer arrives whole or not at all, so files saved before a failure go too.
async fn remove_saved(paths: &[String]) {
    for path in paths {
        let _ = tokio::fs::remove_file(path).await;
    }
}
