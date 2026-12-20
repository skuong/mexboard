//! The account's key pair for receiving shared presentations. Every device of
//! the account can open the private half, because it is sealed with the sync
//! key they all hold. Senders seal deck keys to the public half.

use chacha20poly1305::aead::{rand_core::RngCore, OsRng};
use sha2::{Digest, Sha256};
use x_wing::{DecapsulationKey, Decapsulator, KeyExport};
use zeroize::Zeroizing;

use crate::sync_encryption::sealed_text::{open_text, seal_text};
use crate::sync_encryption::{base64url, SyncEncryptionError, SyncKey};

const SEALED_PURPOSE: &str = "sharing-key";
const SEED_LENGTH: usize = x_wing::DECAPSULATION_KEY_SIZE;

pub struct SharingKeyPair {
    private_key: DecapsulationKey,
}

impl SharingKeyPair {
    pub fn generate() -> Self {
        let mut seed = Zeroizing::new([0u8; SEED_LENGTH]);
        OsRng.fill_bytes(seed.as_mut());
        Self::from_seed(*seed)
    }

    fn from_seed(seed: [u8; SEED_LENGTH]) -> Self {
        Self {
            private_key: DecapsulationKey::from(seed),
        }
    }

    pub fn private_key(&self) -> &DecapsulationKey {
        &self.private_key
    }

    /// The public half, in base64url, for senders to seal deck keys to.
    pub fn public_key(&self) -> String {
        base64url::encode(&self.private_key.encapsulation_key().to_bytes())
    }

    /// A public fingerprint of the public key, so senders notice when it changes.
    pub fn key_id(&self) -> String {
        public_key_id(&self.public_key()).expect("our own public key is valid base64url")
    }

    /// The private half sealed with the sync key, for the account's other devices.
    pub fn seal_private_key(&self, sync_key: &SyncKey) -> String {
        let seed = Zeroizing::new(base64url::encode(self.private_key.as_bytes()));
        seal_text(sync_key, SEALED_PURPOSE, &seed)
    }

    /// Opens a private half another device of the account sealed.
    pub fn open_sealed(sync_key: &SyncKey, sealed: &str) -> Result<Self, SyncEncryptionError> {
        let seed_text = Zeroizing::new(open_text(sync_key, SEALED_PURPOSE, sealed)?);
        let seed = Zeroizing::new(base64url::decode(&seed_text)?);
        let seed: [u8; SEED_LENGTH] = seed
            .as_slice()
            .try_into()
            .map_err(|_| SyncEncryptionError::Malformed)?;
        Ok(Self::from_seed(seed))
    }
}

/// The first 16 bytes of the public key's SHA-256, in base64url.
pub fn public_key_id(public_key: &str) -> Result<String, SyncEncryptionError> {
    let digest = Sha256::digest(base64url::decode(public_key)?);
    Ok(base64url::encode(&digest[..16]))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn another_device_opens_the_sealed_private_key() {
        let sync_key = SyncKey::from_bytes([3; 32]);
        let pair = SharingKeyPair::generate();
        let opened = SharingKeyPair::open_sealed(&sync_key, &pair.seal_private_key(&sync_key))
            .expect("the same sync key opens it");
        assert_eq!(opened.public_key(), pair.public_key());
        assert_eq!(opened.key_id(), pair.key_id());
    }

    #[test]
    fn another_sync_key_cannot_open_it() {
        let pair = SharingKeyPair::generate();
        let sealed = pair.seal_private_key(&SyncKey::from_bytes([3; 32]));
        assert!(SharingKeyPair::open_sealed(&SyncKey::from_bytes([4; 32]), &sealed).is_err());
    }

    #[test]
    fn public_key_and_id_have_the_lengths_the_server_checks() {
        let pair = SharingKeyPair::generate();
        assert_eq!(pair.public_key().len(), 1622);
        assert_eq!(pair.key_id().len(), 22);
    }
}
