//! Transfers since Mexboard opened, shared as Tauri state. Received file keys
//! are kept here so the window never holds them.

use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex, MutexGuard, PoisonError};

use super::api::FileTransferApi;
use super::chunk_cipher::FileKey;
use super::chunk_compression::FileEncoding;
use super::protocol::SealedFileSize;
use super::views::{FileTransfers, IncomingStatus, IncomingTransfer, OutgoingTransfer};

/// What's needed to download an offered file, beyond what the window sees.
#[derive(Clone, Copy)]
pub struct OfferedFile {
    pub key: FileKey,
    pub sealed: SealedFileSize,
    pub encoding: Option<FileEncoding>,
}

pub struct IncomingEntry {
    pub view: IncomingTransfer,
    pub files: Vec<OfferedFile>,
    pub cancelled: Arc<AtomicBool>,
}

pub struct OutgoingEntry {
    pub view: OutgoingTransfer,
    pub cancelled: Arc<AtomicBool>,
}

#[derive(Default)]
pub struct FileTransfersState {
    /// Set once sync connects, so offers can be fetched and downloaded.
    api: Mutex<Option<FileTransferApi>>,
    outgoing: Mutex<Vec<OutgoingEntry>>,
    incoming: Mutex<Vec<IncomingEntry>>,
}

/// A panic while a lock was held can't leave these lists invalid, only stale.
fn lock<T>(mutex: &Mutex<T>) -> MutexGuard<'_, T> {
    mutex.lock().unwrap_or_else(PoisonError::into_inner)
}

impl FileTransfersState {
    pub fn api(&self) -> Option<FileTransferApi> {
        lock(&self.api).clone()
    }

    pub fn set_api(&self, api: Option<FileTransferApi>) {
        *lock(&self.api) = api;
    }

    pub fn snapshot(&self) -> FileTransfers {
        FileTransfers {
            outgoing: lock(&self.outgoing)
                .iter()
                .map(|entry| entry.view.clone())
                .collect(),
            incoming: lock(&self.incoming)
                .iter()
                .map(|entry| entry.view.clone())
                .collect(),
        }
    }

    pub fn add_outgoing(&self, entry: OutgoingEntry) {
        lock(&self.outgoing).insert(0, entry);
    }

    /// Adds an offer unless it's already listed. Returns whether it was added.
    pub fn add_incoming(&self, entry: IncomingEntry) -> bool {
        let mut incoming = lock(&self.incoming);
        if incoming.iter().any(|known| known.view.id == entry.view.id) {
            return false;
        }
        incoming.insert(0, entry);
        true
    }

    /// Changes an outgoing transfer, returning what `change` returns.
    pub fn update_outgoing<R>(
        &self,
        id: &str,
        change: impl FnOnce(&mut OutgoingEntry) -> R,
    ) -> Option<R> {
        lock(&self.outgoing)
            .iter_mut()
            .find(|entry| entry.view.id == id)
            .map(change)
    }

    pub fn update_incoming<R>(
        &self,
        id: &str,
        change: impl FnOnce(&mut IncomingEntry) -> R,
    ) -> Option<R> {
        lock(&self.incoming)
            .iter_mut()
            .find(|entry| entry.view.id == id)
            .map(change)
    }

    pub fn remove_unfinished_direct(&self, id: &str) {
        lock(&self.incoming).retain(|IncomingEntry { view, .. }| {
            view.id != id || !view.is_direct || view.status == IncomingStatus::Received
        });
    }

    /// Takes a finished transfer off the list, in either direction.
    pub fn remove(&self, id: &str) {
        lock(&self.outgoing).retain(|entry| entry.view.id != id);
        lock(&self.incoming).retain(|entry| entry.view.id != id);
    }
}

pub fn is_cancelled(flag: &AtomicBool) -> bool {
    flag.load(Ordering::Relaxed)
}
