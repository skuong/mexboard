use super::sealed_text::{open_text, seal_text};
#[cfg(test)]
use super::sealed_text::{seal_text_with_nonce, NONCE_LENGTH};
use super::{SyncEncryptionError, SyncKey};

/// The longest clip text that can be sealed, in UTF-8 bytes. Sealed and in
/// base64url it stays under the server's 900,000-character limit.
pub const MAX_CLIP_BYTES: usize = 640 * 1024;
const PURPOSE: &str = "clip";

/// Seals clip text as `v1.<key id>.<nonce + ciphertext + tag>`.
pub fn seal_clip(key: &SyncKey, text: &str) -> Result<String, SyncEncryptionError> {
    check_length(text)?;
    Ok(seal_text(key, PURPOSE, text))
}

/// Only for tests, which need fixed output: a nonce must never be reused.
#[cfg(test)]
pub(super) fn seal_clip_with_nonce(
    key: &SyncKey,
    text: &str,
    nonce: [u8; NONCE_LENGTH],
) -> Result<String, SyncEncryptionError> {
    check_length(text)?;
    Ok(seal_text_with_nonce(key, PURPOSE, text, nonce))
}

/// Opens a sealed clip. Fails if it names another key, or was changed.
pub fn open_clip(key: &SyncKey, sealed: &str) -> Result<String, SyncEncryptionError> {
    open_text(key, PURPOSE, sealed)
}

fn check_length(text: &str) -> Result<(), SyncEncryptionError> {
    if text.len() > MAX_CLIP_BYTES {
        return Err(SyncEncryptionError::ClipTooLong);
    }
    Ok(())
}
