//! Seals a short secret to someone's X-Wing public key (ML-KEM-768 + X25519),
//! as `v1.<base64url of ciphertext + nonce + sealed bytes>`. Only the holder
//! of the matching private key can open it.

use chacha20poly1305::aead::{rand_core::RngCore, Aead, KeyInit, OsRng, Payload};
use chacha20poly1305::{XChaCha20Poly1305, XNonce};
use hkdf::Hkdf;
use sha2::Sha256;
use x_wing::{Decapsulate, DecapsulationKey, EncapsulationKey};
use zeroize::Zeroizing;

use crate::sync_encryption::{base64url, SyncEncryptionError};

const NONCE_LENGTH: usize = 24;

/// What a sealed secret is for: the HKDF info for its cipher key, and the
/// associated data that ties it to one place, such as one deck.
pub struct SealPurpose<'a> {
    pub cipher_info: &'a [u8],
    pub associated_data: &'a [u8],
}

pub fn seal_to_public_key(
    public_key: &str,
    purpose: &SealPurpose,
    secret: &[u8],
) -> Result<String, SyncEncryptionError> {
    let public_key = EncapsulationKey::try_from(base64url::decode(public_key)?.as_slice())
        .map_err(|_| SyncEncryptionError::Malformed)?;
    let mut randomness = Zeroizing::new([0u8; x_wing::ENCAPSULATION_RANDOMNESS_SIZE]);
    let mut nonce = [0u8; NONCE_LENGTH];
    OsRng.fill_bytes(randomness.as_mut());
    OsRng.fill_bytes(&mut nonce);
    let (ciphertext, shared_secret) = public_key.encapsulate_deterministic(&(*randomness).into());
    let payload = Payload {
        msg: secret,
        aad: purpose.associated_data,
    };
    let sealed = cipher_for(&shared_secret, purpose.cipher_info)
        .encrypt(XNonce::from_slice(&nonce), payload)
        .expect("encrypting in memory cannot fail");
    let body = [ciphertext.as_slice(), &nonce, &sealed].concat();
    Ok(format!("v1.{}", base64url::encode(&body)))
}

pub fn open_with_private_key(
    private_key: &DecapsulationKey,
    purpose: &SealPurpose,
    sealed: &str,
) -> Result<Vec<u8>, SyncEncryptionError> {
    let body = base64url::decode(
        sealed
            .strip_prefix("v1.")
            .ok_or(SyncEncryptionError::Malformed)?,
    )?;
    if body.len() <= x_wing::CIPHERTEXT_SIZE + NONCE_LENGTH {
        return Err(SyncEncryptionError::Malformed);
    }
    let (ciphertext, rest) = body.split_at(x_wing::CIPHERTEXT_SIZE);
    let (nonce, sealed_secret) = rest.split_at(NONCE_LENGTH);
    let ciphertext =
        x_wing::Ciphertext::try_from(ciphertext).map_err(|_| SyncEncryptionError::Malformed)?;
    let shared_secret = private_key.decapsulate(&ciphertext);
    let payload = Payload {
        msg: sealed_secret,
        aad: purpose.associated_data,
    };
    cipher_for(&shared_secret, purpose.cipher_info)
        .decrypt(XNonce::from_slice(nonce), payload)
        .map_err(|_| SyncEncryptionError::CannotOpen)
}

fn cipher_for(shared_secret: &[u8], info: &[u8]) -> XChaCha20Poly1305 {
    let mut key = [0u8; 32];
    Hkdf::<Sha256>::new(None, shared_secret)
        .expand(info, &mut key)
        .expect("HKDF-SHA256 can produce 32 bytes");
    XChaCha20Poly1305::new(&key.into())
}
