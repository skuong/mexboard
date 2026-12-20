//! Sharing presentations with other Mexboard accounts, end-to-end encrypted.
//! Each deck is sealed with its own deck key, which reaches each person sealed
//! to their account's sharing key. The server stores only sealed data.

pub mod api;
pub mod api_types;
mod api_sharing_keys;
mod api_versions;
mod deck_access;
pub mod deck_cipher;
pub mod deck_key;
mod deck_transfer;
pub mod key_seal;
mod member_keys;
mod sharing_context;
pub mod sharing_key;

#[cfg(test)]
mod flow_tests;
