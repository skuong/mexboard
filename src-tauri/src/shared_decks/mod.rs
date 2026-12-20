//! Sharing presentations with other Mexboard accounts, end-to-end encrypted.
//! Each deck is sealed with its own deck key, which reaches each person sealed
//! to their account's sharing key. The server stores only sealed data.

pub mod deck_cipher;
pub mod deck_key;
pub mod key_seal;
pub mod sharing_key;
