//! Sharing presentations with other Mexboard accounts, end-to-end encrypted.
//! Each deck is sealed with its own deck key, which reaches each person sealed
//! to their account's sharing key. The server stores only sealed data.

pub mod api;
mod api_sharing_keys;
pub mod api_types;
mod api_versions;
mod deck_access;
pub mod deck_cipher;
pub mod deck_key;
mod deck_transfer;
pub mod key_seal;
pub mod local_shares;
mod member_keys;
mod owned_drawing;
pub mod received_commands;
pub mod received_copy;
pub mod reseal_sharing_key;
pub mod share_commands;
pub mod share_member_commands;
mod sharing_context;
pub mod sharing_key;
mod start_share;
pub mod views;
mod waiting_keys;

#[cfg(test)]
mod flow_tests;
