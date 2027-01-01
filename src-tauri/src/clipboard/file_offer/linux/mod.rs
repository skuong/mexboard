mod offered_types;
mod portal;
mod wayland;

use super::FileOffer;
use crate::clipboard::ClipboardManager;
use std::path::PathBuf;

pub async fn write_file_offer(
    manager: &ClipboardManager,
    offer: FileOffer<'_>,
) -> Result<(), String> {
    if std::env::var_os("WAYLAND_DISPLAY").is_none() {
        return manager.write_file_list(offer.paths).await;
    }

    let paths = offer.paths.to_vec();
    let transfer_key = tokio::task::spawn_blocking(move || share_through_portal(&paths))
        .await
        .map_err(|error| error.to_string())?;
    let offered_types = offered_types::for_offer(&offer, transfer_key.as_deref())?;

    let copied = tokio::task::spawn_blocking(move || wayland::copy(offered_types))
        .await
        .map_err(|error| error.to_string())?;
    match copied {
        Ok(()) => Ok(()),
        Err(error) => {
            log::warn!("Couldn't offer the files on Wayland, using a plain file list: {error}");
            manager.write_file_list(offer.paths).await
        }
    }
}

fn share_through_portal(paths: &[PathBuf]) -> Option<String> {
    portal::share_files(paths)
        .inspect_err(|error| log::info!("Not offering the files through the portal: {error}"))
        .ok()
}
