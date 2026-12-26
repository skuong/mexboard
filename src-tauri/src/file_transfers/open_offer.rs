//! Turns an offer from the server into a transfer this computer can download.

use std::sync::{atomic::AtomicBool, Arc};

use super::limits::{count_chunks, largest_sealed_size_of, sealed_size_of};
use super::manifest::{open_manifest, FileManifest, ManifestFile};
use super::protocol::FileOffer;
use super::protocol::SealedFileSize;
use super::state::{IncomingEntry, OfferedFile};
use super::transfer_id::is_transfer_id;
use super::views::{IncomingStatus, IncomingTransfer, TransferFile};
use crate::sync_encryption::SyncKey;

/// The server's chunk counts and sizes must fit the sealed manifest, or the
/// chunks can't be trusted.
fn matches_offer(manifest: &FileManifest, offer: &FileOffer) -> bool {
    manifest.files.len() == offer.files.len()
        && manifest
            .files
            .iter()
            .zip(&offer.files)
            .all(|(file, sealed)| fits_sealed_size(file, sealed))
}

/// A file sent as it is has an exact sealed size; a compressed one is smaller.
fn fits_sealed_size(file: &ManifestFile, sealed: &SealedFileSize) -> bool {
    let has_size = match file.encoding {
        None => sealed.sealed_size == sealed_size_of(file.size),
        Some(encoding) => sealed.sealed_size <= largest_sealed_size_of(file.size, Some(encoding)),
    };
    count_chunks(file.size) == sealed.chunk_count && has_size
}

/// Opens an offer's manifest with the sync key. `None` when this computer
/// can't read it or it doesn't add up.
pub fn open_offer(key: &SyncKey, offer: &FileOffer) -> Option<IncomingEntry> {
    if !is_transfer_id(&offer.id) {
        log::warn!("Ignored a file offer with an unexpected id");
        return None;
    }
    let manifest = open_manifest(key, &offer.sealed_manifest)
        .inspect_err(|error| log::warn!("A file offer could not be opened: {error}"))
        .ok()?;
    if !matches_offer(&manifest, offer) {
        log::warn!("Ignored a file offer whose sizes don't match its manifest");
        return None;
    }
    let mut files = Vec::with_capacity(manifest.files.len());
    for (file, sealed) in manifest.files.iter().zip(&offer.files) {
        let key = file.file_key().ok()?;
        files.push(OfferedFile {
            key,
            sealed: *sealed,
            encoding: file.encoding,
        });
    }
    let view = IncomingTransfer {
        id: offer.id.clone(),
        from_device_id: offer.from_device_id.clone(),
        files: manifest
            .files
            .iter()
            .map(|file| TransferFile {
                name: file.name.clone(),
                size: file.size as f64,
                mime_type: file.mime_type.clone(),
            })
            .collect(),
        total_bytes: manifest.files.iter().map(|file| file.size as f64).sum(),
        received_bytes: 0.0,
        status: IncomingStatus::Offered,
        is_direct: false,
        saved_paths: vec![],
        error: None,
        sent_at: offer.created_at as f64,
        expires_at: offer.expires_at as f64,
    };
    Some(IncomingEntry {
        view,
        files,
        cancelled: Arc::new(AtomicBool::new(false)),
    })
}
