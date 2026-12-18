//! Seals and opens the chunks of a file, each with the file's own key. Must
//! match the phone app's file-chunk-cipher.ts.

use chacha20poly1305::aead::{rand_core::RngCore, Aead, KeyInit, OsRng, Payload};
use chacha20poly1305::{XChaCha20Poly1305, XNonce};

use crate::sync_encryption::SyncEncryptionError;

const NONCE_LENGTH: usize = 24;
const TAG_LENGTH: usize = 16;
pub const FILE_KEY_LENGTH: usize = 32;

pub type FileKey = [u8; FILE_KEY_LENGTH];

/// Where a chunk sits, so a chunk can't be moved, reordered or cut off
/// without it showing.
#[derive(Clone, Copy, Debug)]
pub struct ChunkPosition<'a> {
    pub transfer_id: &'a str,
    pub file_index: usize,
    pub chunk_index: u64,
    pub is_last_chunk: bool,
}

impl ChunkPosition<'_> {
    fn associated_data(&self) -> String {
        format!(
            "mexboard/v1/file-chunk/{}/{}/{}/{}",
            self.transfer_id,
            self.file_index,
            self.chunk_index,
            u8::from(self.is_last_chunk)
        )
    }
}

pub fn generate_file_key() -> FileKey {
    let mut key = [0u8; FILE_KEY_LENGTH];
    OsRng.fill_bytes(&mut key);
    key
}

/// Seals one chunk as `nonce + ciphertext + tag`.
pub fn seal_chunk(key: &FileKey, position: ChunkPosition, plaintext: &[u8]) -> Vec<u8> {
    let mut nonce = [0u8; NONCE_LENGTH];
    OsRng.fill_bytes(&mut nonce);
    seal_chunk_with_nonce(key, position, plaintext, nonce)
}

/// Only for tests, which need fixed output: a nonce must never be reused.
fn seal_chunk_with_nonce(
    key: &FileKey,
    position: ChunkPosition,
    plaintext: &[u8],
    nonce: [u8; NONCE_LENGTH],
) -> Vec<u8> {
    let associated_data = position.associated_data();
    let payload = Payload {
        msg: plaintext,
        aad: associated_data.as_bytes(),
    };
    let ciphertext = XChaCha20Poly1305::new(key.into())
        .encrypt(XNonce::from_slice(&nonce), payload)
        .expect("encrypting in memory cannot fail");
    [nonce.as_slice(), &ciphertext].concat()
}

/// Opens one chunk. Fails if it was changed or belongs somewhere else.
pub fn open_chunk(
    key: &FileKey,
    position: ChunkPosition,
    sealed: &[u8],
) -> Result<Vec<u8>, SyncEncryptionError> {
    if sealed.len() < NONCE_LENGTH + TAG_LENGTH {
        return Err(SyncEncryptionError::Malformed);
    }
    let (nonce, ciphertext) = sealed.split_at(NONCE_LENGTH);
    let associated_data = position.associated_data();
    let payload = Payload {
        msg: ciphertext,
        aad: associated_data.as_bytes(),
    };
    XChaCha20Poly1305::new(key.into())
        .decrypt(XNonce::from_slice(nonce), payload)
        .map_err(|_| SyncEncryptionError::CannotOpen)
}

#[cfg(test)]
#[path = "chunk_cipher_tests.rs"]
mod tests;
