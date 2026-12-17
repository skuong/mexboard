use serde::Serialize;

use super::state::{AccountEncryption, SyncEncryptionState};

/// What the app shows about encryption.
#[derive(Clone, Debug, Serialize, specta::Type, PartialEq, Eq)]
#[serde(tag = "state", rename_all = "kebab-case")]
pub enum SyncEncryptionStatus {
    /// Not known yet: the app hasn't reached the server.
    Unknown,
    /// The user turned encryption off on this device.
    Off,
    /// The server says encryption is off, but not because of a choice made
    /// on this device. Nothing is sent until the user turns it off here too.
    TurnedOffElsewhere,
    /// Clips are sealed with this key. `securityCode` is its id, shown in
    /// groups so the user can compare it across devices.
    On {
        #[serde(rename = "securityCode")]
        security_code: String,
    },
    /// The account is encrypted but this device has no key yet.
    NeedsApproval,
    /// Another device approved this one. Its key is used once the user checks
    /// that `securityCode` matches a device that already had the key.
    CheckSecurityCode {
        #[serde(rename = "securityCode")]
        security_code: String,
    },
}

impl SyncEncryptionStatus {
    pub fn of(state: &SyncEncryptionState) -> Self {
        match state.account() {
            AccountEncryption::Unknown => Self::Unknown,
            AccountEncryption::Off if state.turned_off_here() => Self::Off,
            AccountEncryption::Off => Self::TurnedOffElsewhere,
            AccountEncryption::On { key_id } => {
                let security_code = security_code(&key_id);
                if state.usable_key().is_some() {
                    Self::On { security_code }
                } else if state.unconfirmed_key().is_some() {
                    Self::CheckSecurityCode { security_code }
                } else {
                    Self::NeedsApproval
                }
            }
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
