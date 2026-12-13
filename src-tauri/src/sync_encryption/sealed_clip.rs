use chacha20poly1305::aead::{rand_core::RngCore, Aead, KeyInit, OsRng, Payload};
use chacha20poly1305::{XChaCha20Poly1305, XNonce};

use super::{base64url, SyncEncryptionError, SyncKey};

/// The longest clip text that can be sealed, in UTF-8 bytes. Sealed and in
/// base64url it stays under the server's 900,000-character limit.
pub const MAX_CLIP_BYTES: usize = 640 * 1024;
const NONCE_LENGTH: usize = 24;
const ASSOCIATED_DATA_LABEL: &str = "mexboard/v1/clip.";

/// Seals clip text as `v1.<key id>.<nonce + ciphertext + tag>`.
pub fn seal_clip(key: &SyncKey, text: &str) -> Result<String, SyncEncryptionError> {
    let mut nonce = [0u8; NONCE_LENGTH];
    OsRng.fill_bytes(&mut nonce);
    seal_clip_with_nonce(key, text, nonce)
}

/// Only for tests, which need fixed output: a nonce must never be reused.
pub(super) fn seal_clip_with_nonce(
    key: &SyncKey,
    text: &str,
    nonce: [u8; NONCE_LENGTH],
) -> Result<String, SyncEncryptionError> {
    if text.len() > MAX_CLIP_BYTES {
        return Err(SyncEncryptionError::ClipTooLong);
    }
    let key_id = key.key_id();
    let cipher = XChaCha20Poly1305::new(&key.clip_cipher_key().into());
    let associated_data = format!("{ASSOCIATED_DATA_LABEL}{key_id}");
    let payload = Payload {
        msg: text.as_bytes(),
        aad: associated_data.as_bytes(),
    };
    let ciphertext = cipher
        .encrypt(XNonce::from_slice(&nonce), payload)
        .expect("encrypting in memory cannot fail");

    let body = [nonce.as_slice(), &ciphertext].concat();
    Ok(format!("v1.{key_id}.{}", base64url::encode(&body)))
}

/// Opens a sealed clip. Fails if it names another key, or was changed.
pub fn open_clip(key: &SyncKey, sealed: &str) -> Result<String, SyncEncryptionError> {
    let (key_id, body) = split_sealed_clip(sealed)?;
    if key_id != key.key_id() {
        return Err(SyncEncryptionError::WrongKey);
    }
    let body = base64url::decode(body)?;
    if body.len() < NONCE_LENGTH + 16 {
        return Err(SyncEncryptionError::Malformed);
    }
    let (nonce, ciphertext) = body.split_at(NONCE_LENGTH);
    let cipher = XChaCha20Poly1305::new(&key.clip_cipher_key().into());
    let associated_data = format!("{ASSOCIATED_DATA_LABEL}{key_id}");
    let payload = Payload {
        msg: ciphertext,
        aad: associated_data.as_bytes(),
    };
    let text = cipher
        .decrypt(XNonce::from_slice(nonce), payload)
        .map_err(|_| SyncEncryptionError::CannotOpen)?;
    String::from_utf8(text).map_err(|_| SyncEncryptionError::CannotOpen)
}

fn split_sealed_clip(sealed: &str) -> Result<(&str, &str), SyncEncryptionError> {
    let mut parts = sealed.splitn(3, '.');
    match (parts.next(), parts.next(), parts.next()) {
        (Some("v1"), Some(key_id), Some(body)) => Ok((key_id, body)),
        _ => Err(SyncEncryptionError::Malformed),
    }
}
