//! End-to-end encryption for clipboard sync. Clips are sealed with a sync key
//! that only the user's devices hold; the server relays them without being
//! able to read them. The phone app implements the same format; both test
//! against test-vectors.json.

pub mod account_key_id;
pub mod base64url;
pub mod commands;
pub mod device_name;
pub mod error;
pub mod key_storage;
pub mod key_transfer;
pub mod pairing_code;
pub mod pending_key_request;
pub mod sealed_clip;
pub mod sealed_text;
pub mod server_api;
pub mod server_key_requests;
pub mod state;
pub mod status;
pub mod sync_key;

#[cfg(test)]
mod behaviour_tests;
#[cfg(test)]
mod pending_request_tests;
#[cfg(test)]
mod test_vectors;
#[cfg(test)]
mod trust_tests;

pub use error::SyncEncryptionError;
pub use state::SyncEncryptionState;
pub use sync_key::SyncKey;
