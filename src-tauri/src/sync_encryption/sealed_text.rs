//! Text sealed with the sync key, as `v1.<key id>.<nonce + ciphertext + tag>`.
//! Each kind of sealed text names its purpose in the associated data, so one
//! kind can't be passed off as another, such as a relay message as a clip.

use chacha20poly1305::aead::{rand_core::RngCore, Aead, KeyInit, OsRng, Payload};
use chacha20poly1305::{XChaCha20Poly1305, XNonce};

use super::{base64url, SyncEncryptionError, SyncKey};

pub(super) const NONCE_LENGTH: usize = 24;
const TAG_LENGTH: usize = 16;

/// Seals text for one purpose, such as "clip" or "relay".
pub fn seal_text(key: &SyncKey, purpose: &str, text: &str) -> String {
    let mut nonce = [0u8; NONCE_LENGTH];
    OsRng.fill_bytes(&mut nonce);
    seal_text_with_nonce(key, purpose, text, nonce)
}

/// Fixed output only for tests; a nonce must never be reused.
pub(super) fn seal_text_with_nonce(
    key: &SyncKey,
    purpose: &str,
    text: &str,
    nonce: [u8; NONCE_LENGTH],
) -> String {
    let key_id = key.key_id();
    let associated_data = associated_data(purpose, &key_id);
    let payload = Payload {
        msg: text.as_bytes(),
        aad: associated_data.as_bytes(),
    };
    let ciphertext = XChaCha20Poly1305::new(&key.clip_cipher_key().into())
        .encrypt(XNonce::from_slice(&nonce), payload)
        .expect("encrypting in memory cannot fail");
    let body = [nonce.as_slice(), &ciphertext].concat();
    format!("v1.{key_id}.{}", base64url::encode(&body))
}

/// Opens text sealed for `purpose`. Fails if it names another key, was sealed
/// for another purpose, or was changed.
pub fn open_text(
    key: &SyncKey,
    purpose: &str,
    sealed: &str,
) -> Result<String, SyncEncryptionError> {
    let mut parts = sealed.splitn(3, '.');
    let (Some("v1"), Some(key_id), Some(body)) = (parts.next(), parts.next(), parts.next()) else {
        return Err(SyncEncryptionError::Malformed);
    };
    if key_id != key.key_id() {
        return Err(SyncEncryptionError::WrongKey);
    }
    let body = base64url::decode(body)?;
    if body.len() < NONCE_LENGTH + TAG_LENGTH {
        return Err(SyncEncryptionError::Malformed);
    }
    let (nonce, ciphertext) = body.split_at(NONCE_LENGTH);
    let associated_data = associated_data(purpose, key_id);
    let payload = Payload {
        msg: ciphertext,
        aad: associated_data.as_bytes(),
    };
    let text = XChaCha20Poly1305::new(&key.clip_cipher_key().into())
        .decrypt(XNonce::from_slice(nonce), payload)
        .map_err(|_| SyncEncryptionError::CannotOpen)?;
    String::from_utf8(text).map_err(|_| SyncEncryptionError::CannotOpen)
}

fn associated_data(purpose: &str, key_id: &str) -> String {
    format!("mexboard/v1/{purpose}.{key_id}")
}

#[cfg(test)]
mod tests {
    use super::*;

    /// The phone app's relay-envelope.test.ts expects the same text.
    #[test]
    fn matches_what_the_phone_app_seals() {
        let key = SyncKey::from_bytes([7; 32]);
        let sealed = seal_text_with_nonce(&key, "relay", "hello", [9; NONCE_LENGTH]);
        assert_eq!(sealed, "v1.jGPD5KR2olOvicebL35Ejg.CQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJzMMJvuS3ollSvhIvYexFttDCXM3S");
        assert_eq!(open_text(&key, "relay", &sealed).unwrap(), "hello");
        assert!(open_text(&key, "clip", &sealed).is_err());
    }
}
