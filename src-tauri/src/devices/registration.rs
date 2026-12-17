use serde::Serialize;

use crate::sync_encryption::state::{AccountEncryption, SyncEncryptionState};

/// The body of `PUT /api/devices/{id}`. A computer gets no push messages.
#[derive(Debug, Serialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct DeviceRegistration {
    pub name: String,
    pub platform: &'static str,
    pub push_token: Option<String>,
    pub show_clip_in_notifications: bool,
    /// The id of the sync key this computer holds, or null for none. Left out
    /// while the account's encryption isn't known yet, so the server keeps
    /// what this computer reported last.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub sync_key_id: Option<Option<String>>,
}

impl DeviceRegistration {
    pub fn new(name: String, encryption: &SyncEncryptionState) -> Self {
        Self {
            name,
            platform: THIS_PLATFORM,
            push_token: None,
            show_clip_in_notifications: false,
            sync_key_id: held_sync_key_id(encryption),
        }
    }
}

fn held_sync_key_id(encryption: &SyncEncryptionState) -> Option<Option<String>> {
    if encryption.account() == AccountEncryption::Unknown {
        return None;
    }
    Some(encryption.local_key().map(|key| key.key_id()))
}

#[cfg(target_os = "linux")]
const THIS_PLATFORM: &str = "linux";
#[cfg(target_os = "windows")]
const THIS_PLATFORM: &str = "windows";
#[cfg(not(any(target_os = "linux", target_os = "windows")))]
const THIS_PLATFORM: &str = "macos";

#[cfg(test)]
mod tests {
    use super::DeviceRegistration;
    use crate::sync_encryption::state::{AccountEncryption, SyncEncryptionState};
    use crate::sync_encryption::SyncKey;
    use serde_json::json;

    fn body_of(encryption: &SyncEncryptionState) -> serde_json::Value {
        serde_json::to_value(DeviceRegistration::new("Pop!_OS 26.04".into(), encryption)).unwrap()
    }

    #[test]
    fn leaves_out_the_key_while_encryption_is_unknown() {
        let body = body_of(&SyncEncryptionState::default());
        assert!(body.get("syncKeyId").is_none());
        assert_eq!(body["pushToken"], json!(null));
    }

    #[test]
    fn reports_no_key_when_this_computer_holds_none() {
        let encryption = SyncEncryptionState::default();
        encryption.set_account(AccountEncryption::Off);
        assert_eq!(body_of(&encryption)["syncKeyId"], json!(null));
    }

    #[test]
    fn reports_the_id_of_the_key_it_holds() {
        let key = SyncKey::generate();
        let encryption = SyncEncryptionState::default();
        encryption.set_account(AccountEncryption::On {
            key_id: "another".into(),
        });
        encryption.set_local_key(Some(key.clone()));
        assert_eq!(body_of(&encryption)["syncKeyId"], json!(key.key_id()));
    }
}
