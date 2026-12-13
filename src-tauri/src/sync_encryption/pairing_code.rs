use sha2::{Digest, Sha256};

use super::{base64url, SyncEncryptionError};

const PAIRING_CODE_LABEL: &[u8] = b"mexboard/v1/pairing-code";

/// The 6-digit code both devices show while a new device waits for approval.
/// It's made from the new device's public key, so matching codes mean the
/// server didn't swap in a key of its own.
pub fn pairing_code(public_key: &str) -> Result<String, SyncEncryptionError> {
    let public_key = base64url::decode(public_key)?;
    let digest = Sha256::new()
        .chain_update(PAIRING_CODE_LABEL)
        .chain_update(&public_key)
        .finalize();
    let number = u32::from_be_bytes([digest[0], digest[1], digest[2], digest[3]]);
    Ok(format!("{:06}", number % 1_000_000))
}
