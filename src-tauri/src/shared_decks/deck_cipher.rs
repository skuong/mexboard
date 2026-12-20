//! Seals a deck's title and its chunks with the deck key. The associated data
//! names the deck, version and place, so nothing can be swapped or cut off.

use chacha20poly1305::aead::{rand_core::RngCore, Aead, KeyInit, OsRng, Payload};
use chacha20poly1305::{XChaCha20Poly1305, XNonce};

use super::deck_key::DeckKey;
use crate::sync_encryption::{base64url, SyncEncryptionError};

const NONCE_LENGTH: usize = 24;
const TAG_LENGTH: usize = 16;

/// Where a chunk sits in a deck version.
#[derive(Clone, Copy, Debug)]
pub struct ChunkPosition<'a> {
    pub deck_id: &'a str,
    pub version: u32,
    pub chunk_index: usize,
    pub is_last_chunk: bool,
}

impl ChunkPosition<'_> {
    fn associated_data(&self) -> String {
        format!(
            "mexboard/v1/deck-chunk/{}/{}/{}/{}",
            self.deck_id,
            self.version,
            self.chunk_index,
            u8::from(self.is_last_chunk)
        )
    }
}

/// Seals one chunk as `nonce + ciphertext + tag`.
pub fn seal_chunk(key: &DeckKey, position: ChunkPosition, plaintext: &[u8]) -> Vec<u8> {
    seal_bytes(key, &position.associated_data(), plaintext)
}

pub fn open_chunk(
    key: &DeckKey,
    position: ChunkPosition,
    sealed: &[u8],
) -> Result<Vec<u8>, SyncEncryptionError> {
    open_bytes(key, &position.associated_data(), sealed)
}

/// Seals the title as `v1.<base64url>`, so the server can store it as text.
pub fn seal_title(key: &DeckKey, deck_id: &str, title: &str) -> String {
    let sealed = seal_bytes(key, &title_associated_data(deck_id), title.as_bytes());
    format!("v1.{}", base64url::encode(&sealed))
}

pub fn open_title(
    key: &DeckKey,
    deck_id: &str,
    sealed: &str,
) -> Result<String, SyncEncryptionError> {
    let body = base64url::decode(
        sealed
            .strip_prefix("v1.")
            .ok_or(SyncEncryptionError::Malformed)?,
    )?;
    let title = open_bytes(key, &title_associated_data(deck_id), &body)?;
    String::from_utf8(title).map_err(|_| SyncEncryptionError::CannotOpen)
}

fn title_associated_data(deck_id: &str) -> String {
    format!("mexboard/v1/deck-title/{deck_id}")
}

fn seal_bytes(key: &DeckKey, associated_data: &str, plaintext: &[u8]) -> Vec<u8> {
    let mut nonce = [0u8; NONCE_LENGTH];
    OsRng.fill_bytes(&mut nonce);
    let payload = Payload {
        msg: plaintext,
        aad: associated_data.as_bytes(),
    };
    let ciphertext = XChaCha20Poly1305::new(key.as_bytes().into())
        .encrypt(XNonce::from_slice(&nonce), payload)
        .expect("encrypting in memory cannot fail");
    [nonce.as_slice(), &ciphertext].concat()
}

fn open_bytes(
    key: &DeckKey,
    associated_data: &str,
    sealed: &[u8],
) -> Result<Vec<u8>, SyncEncryptionError> {
    if sealed.len() < NONCE_LENGTH + TAG_LENGTH {
        return Err(SyncEncryptionError::Malformed);
    }
    let (nonce, ciphertext) = sealed.split_at(NONCE_LENGTH);
    let payload = Payload {
        msg: ciphertext,
        aad: associated_data.as_bytes(),
    };
    XChaCha20Poly1305::new(key.as_bytes().into())
        .decrypt(XNonce::from_slice(nonce), payload)
        .map_err(|_| SyncEncryptionError::CannotOpen)
}

#[cfg(test)]
#[path = "deck_cipher_tests.rs"]
mod tests;
