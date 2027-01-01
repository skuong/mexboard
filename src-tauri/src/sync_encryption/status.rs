use serde::Serialize;

use super::state::{AccountEncryption, SyncEncryptionState};

#[derive(Clone, Debug, Serialize, specta::Type, PartialEq, Eq)]
#[serde(tag = "state", rename_all = "kebab-case")]
pub enum SyncEncryptionStatus {
    Unknown,
    Off,
    TurnedOffElsewhere,
    On {
        #[serde(rename = "securityCode")]
        security_code: String,
    },
    NeedsApproval,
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

fn security_code(key_id: &str) -> String {
    let characters: Vec<char> = key_id.chars().take(16).collect();
    characters
        .chunks(4)
        .map(|group| group.iter().collect::<String>())
        .collect::<Vec<_>>()
        .join(" · ")
}
