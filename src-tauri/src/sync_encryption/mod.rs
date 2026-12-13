//! End-to-end encryption for clipboard sync. Clips are sealed with a sync key
//! that only the user's devices hold; the server relays them without being
//! able to read them. The phone app implements the same format; both test
//! against test-vectors.json.

pub mod base64url;
pub mod error;
pub mod key_storage;
pub mod key_transfer;
pub mod pairing_code;
pub mod sealed_clip;
pub mod sync_key;

#[cfg(test)]
mod behaviour_tests;
#[cfg(test)]
mod test_vectors;

pub use error::SyncEncryptionError;
pub use sync_key::SyncKey;
