use super::chunk_cipher::{generate_file_key, FileKey};
use super::files_to_send::FileToSend;
use super::limits::{count_chunks, largest_sealed_size_of};
use super::manifest::{seal_manifest, FileManifest, ManifestFile};
use super::protocol::SealedFileSize;
use super::transfer_id::new_transfer_id;
use crate::sync_encryption::{base64url, SyncKey};

pub struct KeyedFile {
    pub file: FileToSend,
    pub key: FileKey,
}

/// Files ready to send: their description is sealed, and each has the key its
/// chunks are sealed with on the way out.
pub struct SealedTransfer {
    pub id: String,
    pub sealed_manifest: String,
    pub sealed_sizes: Vec<SealedFileSize>,
    pub files: Vec<KeyedFile>,
}

impl SealedTransfer {
    pub fn new(sync_key: &SyncKey, files: Vec<FileToSend>) -> Self {
        let files: Vec<KeyedFile> = files
            .into_iter()
            .map(|file| KeyedFile {
                file,
                key: generate_file_key(),
            })
            .collect();
        let manifest = FileManifest::new(files.iter().map(describe).collect());
        Self {
            id: new_transfer_id(),
            sealed_manifest: seal_manifest(sync_key, &manifest),
            sealed_sizes: files.iter().map(largest_sealed_size).collect(),
            files,
        }
    }
}

fn describe(KeyedFile { file, key }: &KeyedFile) -> ManifestFile {
    ManifestFile {
        name: file.name.clone(),
        size: file.size,
        mime_type: file.mime_type.into(),
        key: base64url::encode(key),
        encoding: file.encoding,
    }
}

fn largest_sealed_size(KeyedFile { file, .. }: &KeyedFile) -> SealedFileSize {
    SealedFileSize {
        sealed_size: largest_sealed_size_of(file.size, file.encoding),
        chunk_count: count_chunks(file.size),
    }
}
