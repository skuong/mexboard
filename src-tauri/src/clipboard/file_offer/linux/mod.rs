//! On Wayland, the files are offered in every form Linux apps ask for:
//!
//! - a key from the file transfer portal, which gives apps in a sandbox
//!   (Flatpak, Snap) access to the files. They can't open the paths
//!   themselves, so without it pasting into them fails;
//! - the paths as `text/uri-list` and `x-special/gnome-copied-files`, for
//!   every other app and for file managers;
//! - for a file from the web, its address as text and as an HTML image.
//!
//! No image data is offered: apps that find it paste a still picture instead
//! of the file, which loses a GIF's animation.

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
            // A compositor without a data-control protocol; arboard falls back to X11.
            log::warn!("Couldn't offer the files on Wayland, using a plain file list: {error}");
            manager.write_file_list(offer.paths).await
        }
    }
}

/// The portal's key for the files, or `None` where the portal isn't running.
/// Apps outside a sandbox paste the paths either way.
fn share_through_portal(paths: &[PathBuf]) -> Option<String> {
    portal::share_files(paths)
        .inspect_err(|error| log::info!("Not offering the files through the portal: {error}"))
        .ok()
}
