use chacha20poly1305::aead::{rand_core::RngCore, Aead, KeyInit, OsRng, Payload};
use chacha20poly1305::{XChaCha20Poly1305, XNonce};
use serde::{Deserialize, Serialize};

use super::chunk_cipher::{FileKey, FILE_KEY_LENGTH};
use super::chunk_compression::FileEncoding;
use crate::sync_encryption::{base64url, SyncEncryptionError, SyncKey};

const NONCE_LENGTH: usize = 24;
const MANIFEST_VERSION: u8 = 1;

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ManifestFile {
    pub name: String,
    pub size: u64,
    pub mime_type: String,
    pub key: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub encoding: Option<FileEncoding>,
}

impl ManifestFile {
    pub fn file_key(&self) -> Result<FileKey, SyncEncryptionError> {
        let bytes = base64url::decode(&self.key)?;
        <[u8; FILE_KEY_LENGTH]>::try_from(bytes).map_err(|_| SyncEncryptionError::Malformed)
    }
}

#[derive(Debug, PartialEq, Eq, Serialize, Deserialize)]
pub struct FileManifest {
    pub v: u8,
    pub files: Vec<ManifestFile>,
}

impl FileManifest {
    pub fn new(files: Vec<ManifestFile>) -> Self {
        Self {
            v: MANIFEST_VERSION,
            files,
        }
    }
}

fn associated_data(key_id: &str) -> String {
    format!("mexboard/v1/file-manifest.{key_id}")
}

pub fn seal_manifest(key: &SyncKey, manifest: &FileManifest) -> String {
    let mut nonce = [0u8; NONCE_LENGTH];
    OsRng.fill_bytes(&mut nonce);
    let key_id = key.key_id();
    let json = serde_json::to_string(manifest).expect("a manifest always serializes");
    let associated_data = associated_data(&key_id);
    let payload = Payload {
        msg: json.as_bytes(),
        aad: associated_data.as_bytes(),
    };
    let ciphertext = XChaCha20Poly1305::new(&key.clip_cipher_key().into())
        .encrypt(XNonce::from_slice(&nonce), payload)
        .expect("encrypting in memory cannot fail");
    let body = [nonce.as_slice(), &ciphertext].concat();
    format!("v1.{key_id}.{}", base64url::encode(&body))
}

pub fn open_manifest(key: &SyncKey, sealed: &str) -> Result<FileManifest, SyncEncryptionError> {
    let parts: Vec<&str> = sealed.split('.').collect();
    let [version, key_id, body] = parts.as_slice() else {
        return Err(SyncEncryptionError::Malformed);
    };
    if *version != "v1" {
        return Err(SyncEncryptionError::Malformed);
    }
    if *key_id != key.key_id() {
        return Err(SyncEncryptionError::WrongKey);
    }
    let body = base64url::decode(body)?;
    if body.len() <= NONCE_LENGTH {
        return Err(SyncEncryptionError::Malformed);
    }
    let (nonce, ciphertext) = body.split_at(NONCE_LENGTH);
    let associated_data = associated_data(key_id);
    let payload = Payload {
        msg: ciphertext,
        aad: associated_data.as_bytes(),
    };
    let json = XChaCha20Poly1305::new(&key.clip_cipher_key().into())
        .decrypt(XNonce::from_slice(nonce), payload)
        .map_err(|_| SyncEncryptionError::CannotOpen)?;
    let manifest: FileManifest =
        serde_json::from_slice(&json).map_err(|_| SyncEncryptionError::Malformed)?;
    if manifest.v != MANIFEST_VERSION {
        return Err(SyncEncryptionError::Malformed);
    }
    Ok(manifest)
}

#[cfg(test)]
#[path = "manifest_tests.rs"]
mod tests;
