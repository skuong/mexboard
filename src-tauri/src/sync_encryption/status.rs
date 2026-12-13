use serde::Serialize;

use super::state::{AccountEncryption, SyncEncryptionState};

/// What the app shows about encryption.
#[derive(Clone, Debug, Serialize, specta::Type, PartialEq, Eq)]
#[serde(tag = "state", rename_all = "kebab-case")]
pub enum SyncEncryptionStatus {
    /// Not known yet: the app hasn't reached the server.
    Unknown,
    Off,
    /// Clips are sealed with this key. `securityCode` is its id, shown in
    /// groups so the user can compare it across devices.
    On {
        #[serde(rename = "securityCode")]
        security_code: String,
    },
    /// The account is encrypted but this device has no key yet.
    NeedsApproval,
}

impl SyncEncryptionStatus {
    pub fn of(state: &SyncEncryptionState) -> Self {
        match state.account() {
            AccountEncryption::Unknown => Self::Unknown,
            AccountEncryption::Off => Self::Off,
            AccountEncryption::On { key_id } => match state.usable_key() {
                Some(_) => Self::On {
                    security_code: security_code(&key_id),
                },
                None => Self::NeedsApproval,
            },
        }
    }
}

/// The first 16 characters of the key id in groups of four, such as
/// `JSBz · oTuK · 6TP0 · tbsA`. Every device with the key shows the same code.
fn security_code(key_id: &str) -> String {
    let characters: Vec<char> = key_id.chars().take(16).collect();
    characters
        .chunks(4)
        .map(|group| group.iter().collect::<String>())
        .collect::<Vec<_>>()
        .join(" · ")
}
