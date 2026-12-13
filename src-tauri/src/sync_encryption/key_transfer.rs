//! Hands the sync key to a new device with X-Wing, a post-quantum key exchange
//! (ML-KEM-768 + X25519). The new device makes a one-time key pair and shares
//! the public half; an approving device seals the sync key to it.

use chacha20poly1305::aead::{rand_core::RngCore, Aead, KeyInit, OsRng, Payload};
use chacha20poly1305::{XChaCha20Poly1305, XNonce};
use hkdf::Hkdf;
use sha2::Sha256;
use x_wing::{Decapsulate, DecapsulationKey, Decapsulator, EncapsulationKey, KeyExport};

use super::{base64url, SyncEncryptionError, SyncKey};

const TRANSFER_KEY_INFO: &[u8] = b"mexboard/v1/key-transfer";
const ASSOCIATED_DATA: &[u8] = b"mexboard/v1/key-transfer";
const NONCE_LENGTH: usize = 24;

/// The private half a new device keeps while it waits for approval.
pub struct KeyRequestSecret {
    decapsulation_key: DecapsulationKey,
}

impl KeyRequestSecret {
    pub fn generate() -> Self {
        let mut seed = [0u8; x_wing::DECAPSULATION_KEY_SIZE];
        OsRng.fill_bytes(&mut seed);
        Self::from_seed(seed)
    }

    pub fn from_seed(seed: [u8; x_wing::DECAPSULATION_KEY_SIZE]) -> Self {
        Self {
            decapsulation_key: DecapsulationKey::from(seed),
        }
    }

    /// The public key to send in the key request, in base64url.
    pub fn public_key(&self) -> String {
        base64url::encode(&self.decapsulation_key.encapsulation_key().to_bytes())
    }

    /// Opens the sealed key an approving device sent.
    pub fn open_sealed_key(&self, sealed_key: &str) -> Result<SyncKey, SyncEncryptionError> {
        let body = base64url::decode(
            sealed_key
                .strip_prefix("v1.")
                .ok_or(SyncEncryptionError::Malformed)?,
        )?;
        if body.len() <= x_wing::CIPHERTEXT_SIZE + NONCE_LENGTH {
            return Err(SyncEncryptionError::Malformed);
        }
        let (ciphertext, rest) = body.split_at(x_wing::CIPHERTEXT_SIZE);
        let (nonce, sealed) = rest.split_at(NONCE_LENGTH);
        let ciphertext =
            x_wing::Ciphertext::try_from(ciphertext).map_err(|_| SyncEncryptionError::Malformed)?;
        let shared_secret = self.decapsulation_key.decapsulate(&ciphertext);

        let key_bytes = transfer_cipher(&shared_secret)
            .decrypt(
                XNonce::from_slice(nonce),
                Payload {
                    msg: sealed,
                    aad: ASSOCIATED_DATA,
                },
            )
            .map_err(|_| SyncEncryptionError::CannotOpen)?;
        let key_bytes: [u8; 32] = key_bytes
            .try_into()
            .map_err(|_| SyncEncryptionError::CannotOpen)?;
        Ok(SyncKey::from_bytes(key_bytes))
    }
}

/// Seals the sync key to a new device's public key, as `v1.<base64url>`.
pub fn seal_key_for(public_key: &str, key: &SyncKey) -> Result<String, SyncEncryptionError> {
    let mut randomness = [0u8; x_wing::ENCAPSULATION_RANDOMNESS_SIZE];
    let mut nonce = [0u8; NONCE_LENGTH];
    OsRng.fill_bytes(&mut randomness);
    OsRng.fill_bytes(&mut nonce);
    seal_key_deterministically(public_key, key, &randomness, nonce)
}

/// Only for tests, which need fixed output: randomness must never be reused.
pub(super) fn seal_key_deterministically(
    public_key: &str,
    key: &SyncKey,
    randomness: &[u8; x_wing::ENCAPSULATION_RANDOMNESS_SIZE],
    nonce: [u8; NONCE_LENGTH],
) -> Result<String, SyncEncryptionError> {
    let public_key = EncapsulationKey::try_from(base64url::decode(public_key)?.as_slice())
        .map_err(|_| SyncEncryptionError::Malformed)?;
    let (ciphertext, shared_secret) = public_key.encapsulate_deterministic(&(*randomness).into());

    let sealed = transfer_cipher(&shared_secret)
        .encrypt(
            XNonce::from_slice(&nonce),
            Payload {
                msg: key.as_bytes(),
                aad: ASSOCIATED_DATA,
            },
        )
        .expect("encrypting in memory cannot fail");
    let body = [ciphertext.as_slice(), &nonce, &sealed].concat();
    Ok(format!("v1.{}", base64url::encode(&body)))
}

fn transfer_cipher(shared_secret: &[u8]) -> XChaCha20Poly1305 {
    let mut key = [0u8; 32];
    Hkdf::<Sha256>::new(None, shared_secret)
        .expand(TRANSFER_KEY_INFO, &mut key)
        .expect("HKDF-SHA256 can produce 32 bytes");
    XChaCha20Poly1305::new(&key.into())
}
