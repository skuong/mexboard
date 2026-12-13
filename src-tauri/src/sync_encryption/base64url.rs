use base64::{engine::general_purpose::URL_SAFE_NO_PAD, Engine};

use super::SyncEncryptionError;

/// Unpadded base64url, the text form every encrypted value uses on the wire.
pub fn encode(bytes: &[u8]) -> String {
    URL_SAFE_NO_PAD.encode(bytes)
}

pub fn decode(text: &str) -> Result<Vec<u8>, SyncEncryptionError> {
    URL_SAFE_NO_PAD
        .decode(text)
        .map_err(|_| SyncEncryptionError::Malformed)
}
