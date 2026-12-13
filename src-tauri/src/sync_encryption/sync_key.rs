use chacha20poly1305::aead::{rand_core::RngCore, OsRng};
use hkdf::Hkdf;
use sha2::Sha256;
use zeroize::{Zeroize, ZeroizeOnDrop};

use super::{base64url, SyncEncryptionError};

pub const SYNC_KEY_LENGTH: usize = 32;
const KEY_ID_LENGTH: usize = 16;
const CLIP_KEY_INFO: &[u8] = b"mexboard/v1/clip-key";
const KEY_ID_INFO: &[u8] = b"mexboard/v1/key-id";

/// The 32-byte secret shared by all of a user's devices. Clips are sealed with
/// a key derived from it, and its id lets devices and the server check that
/// everyone holds the same one without revealing it.
#[derive(Clone, PartialEq, Eq, Zeroize, ZeroizeOnDrop)]
pub struct SyncKey([u8; SYNC_KEY_LENGTH]);

impl SyncKey {
    pub fn generate() -> Self {
        let mut bytes = [0u8; SYNC_KEY_LENGTH];
        OsRng.fill_bytes(&mut bytes);
        Self(bytes)
    }

    pub fn from_bytes(bytes: [u8; SYNC_KEY_LENGTH]) -> Self {
        Self(bytes)
    }

    /// Reads the form kept in the keyring.
    pub fn from_base64url(text: &str) -> Result<Self, SyncEncryptionError> {
        let bytes: [u8; SYNC_KEY_LENGTH] = base64url::decode(text)?
            .try_into()
            .map_err(|_| SyncEncryptionError::Malformed)?;
        Ok(Self(bytes))
    }

    pub fn to_base64url(&self) -> String {
        base64url::encode(&self.0)
    }

    pub fn as_bytes(&self) -> &[u8; SYNC_KEY_LENGTH] {
        &self.0
    }

    /// A public fingerprint of the key: 16 derived bytes in base64url.
    pub fn key_id(&self) -> String {
        let mut id = [0u8; KEY_ID_LENGTH];
        self.derive(KEY_ID_INFO, &mut id);
        base64url::encode(&id)
    }

    /// The XChaCha20-Poly1305 key that seals clips.
    pub fn clip_cipher_key(&self) -> [u8; 32] {
        let mut key = [0u8; 32];
        self.derive(CLIP_KEY_INFO, &mut key);
        key
    }

    fn derive(&self, info: &[u8], output: &mut [u8]) {
        Hkdf::<Sha256>::new(None, &self.0)
            .expand(info, output)
            .expect("HKDF-SHA256 can produce up to 8160 bytes");
    }
}

impl std::fmt::Debug for SyncKey {
    fn fmt(&self, formatter: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(formatter, "SyncKey({})", self.key_id())
    }
}
