//! The random key one shared deck is sealed with. It reaches each person
//! sealed to their sharing key, and is replaced when someone is removed.

use chacha20poly1305::aead::{rand_core::RngCore, OsRng};
use hkdf::Hkdf;
use sha2::Sha256;
use zeroize::{Zeroize, ZeroizeOnDrop};

use super::key_seal::{open_with_private_key, seal_to_public_key, SealPurpose};
use super::sharing_key::SharingKeyPair;
use crate::sync_encryption::{base64url, SyncEncryptionError};

pub const DECK_KEY_LENGTH: usize = 32;
const KEY_ID_INFO: &[u8] = b"mexboard/v1/deck-key-id";
const SEAL_INFO: &[u8] = b"mexboard/v1/deck-key-seal";

#[derive(Clone, Zeroize, ZeroizeOnDrop)]
pub struct DeckKey([u8; DECK_KEY_LENGTH]);

impl DeckKey {
    pub fn generate() -> Self {
        let mut bytes = [0u8; DECK_KEY_LENGTH];
        OsRng.fill_bytes(&mut bytes);
        Self(bytes)
    }

    pub fn as_bytes(&self) -> &[u8; DECK_KEY_LENGTH] {
        &self.0
    }

    /// A public fingerprint: 16 derived bytes in base64url.
    pub fn key_id(&self) -> String {
        let mut id = [0u8; 16];
        Hkdf::<Sha256>::new(None, &self.0)
            .expand(KEY_ID_INFO, &mut id)
            .expect("HKDF-SHA256 can produce 16 bytes");
        base64url::encode(&id)
    }

    /// Seals this key to a person's sharing key, bound to this deck.
    pub fn seal_for(&self, public_key: &str, deck_id: &str) -> Result<String, SyncEncryptionError> {
        let associated_data = associated_data(deck_id);
        seal_to_public_key(public_key, &purpose(&associated_data), &self.0)
    }

    /// Opens a deck key sealed to our sharing key for this deck.
    pub fn open(
        pair: &SharingKeyPair,
        deck_id: &str,
        sealed: &str,
    ) -> Result<Self, SyncEncryptionError> {
        let associated_data = associated_data(deck_id);
        let bytes = open_with_private_key(pair.private_key(), &purpose(&associated_data), sealed)?;
        let bytes: [u8; DECK_KEY_LENGTH] = bytes
            .as_slice()
            .try_into()
            .map_err(|_| SyncEncryptionError::CannotOpen)?;
        Ok(Self(bytes))
    }
}

fn associated_data(deck_id: &str) -> String {
    format!("mexboard/v1/deck-key/{deck_id}")
}

fn purpose(associated_data: &str) -> SealPurpose<'_> {
    SealPurpose {
        cipher_info: SEAL_INFO,
        associated_data: associated_data.as_bytes(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_recipient_opens_the_deck_key_for_that_deck_only() {
        let recipient = SharingKeyPair::generate();
        let key = DeckKey::generate();
        let sealed = key.seal_for(&recipient.public_key(), "deck-1").unwrap();

        let opened = DeckKey::open(&recipient, "deck-1", &sealed).unwrap();
        assert_eq!(opened.as_bytes(), key.as_bytes());
        assert!(DeckKey::open(&recipient, "deck-2", &sealed).is_err());
    }

    #[test]
    fn someone_else_cannot_open_it() {
        let key = DeckKey::generate();
        let sealed = key
            .seal_for(&SharingKeyPair::generate().public_key(), "deck-1")
            .unwrap();
        assert!(DeckKey::open(&SharingKeyPair::generate(), "deck-1", &sealed).is_err());
    }
}
