use serde_json::{json, Value};

use crate::sync_encryption::state::{AccountEncryption, SyncEncryptionState};

/// Which sync key this computer holds, as reported to the server.
#[derive(Debug, PartialEq)]
enum HeldSyncKey {
    /// The account's encryption isn't known yet, so the key may not be loaded.
    /// Nothing is reported, and the server keeps what it had.
    NotKnownYet,
    NoKey,
    Key {
        key_id: String,
    },
}

impl HeldSyncKey {
    fn of(encryption: &SyncEncryptionState) -> Self {
        if encryption.account() == AccountEncryption::Unknown {
            return Self::NotKnownYet;
        }
        match encryption.local_key() {
            Some(key) => Self::Key {
                key_id: key.key_id(),
            },
            None => Self::NoKey,
        }
    }
}

/// The body of `PUT /api/devices/{id}`. A computer gets no push messages.
pub fn registration_body(name: &str, encryption: &SyncEncryptionState) -> Value {
    let mut body = json!({
        "name": name,
        "platform": THIS_PLATFORM,
        "pushToken": null,
        "showClipInNotifications": false,
        "canReceiveFiles": true,
        "canReceiveCompressedFiles": true,
    });
    match HeldSyncKey::of(encryption) {
        HeldSyncKey::NotKnownYet => {}
        HeldSyncKey::NoKey => body["syncKeyId"] = Value::Null,
        HeldSyncKey::Key { key_id } => body["syncKeyId"] = json!(key_id),
    }
    body
}

#[cfg(target_os = "linux")]
const THIS_PLATFORM: &str = "linux";
#[cfg(target_os = "windows")]
const THIS_PLATFORM: &str = "windows";
#[cfg(not(any(target_os = "linux", target_os = "windows")))]
const THIS_PLATFORM: &str = "macos";

#[cfg(test)]
mod tests {
    use super::registration_body;
    use crate::sync_encryption::state::{AccountEncryption, SyncEncryptionState};
    use crate::sync_encryption::SyncKey;
    use serde_json::json;

    #[test]
    fn leaves_out_the_key_while_encryption_is_unknown() {
        let body = registration_body("Pop!_OS 26.04", &SyncEncryptionState::default());
        assert!(body.get("syncKeyId").is_none());
        assert_eq!(body["pushToken"], json!(null));
        assert_eq!(body["canReceiveFiles"], json!(true));
        assert_eq!(body["canReceiveCompressedFiles"], json!(true));
    }

    #[test]
    fn reports_no_key_when_this_computer_holds_none() {
        let encryption = SyncEncryptionState::default();
        encryption.set_account(AccountEncryption::Off);
        let body = registration_body("Pop!_OS 26.04", &encryption);
        assert_eq!(body.get("syncKeyId"), Some(&json!(null)));
    }

    #[test]
    fn reports_the_id_of_the_key_it_holds() {
        let key = SyncKey::generate();
        let encryption = SyncEncryptionState::default();
        encryption.set_account(AccountEncryption::On {
            key_id: "another".into(),
        });
        encryption.set_local_key(Some(key.clone()));
        let body = registration_body("Pop!_OS 26.04", &encryption);
        assert_eq!(body["syncKeyId"], json!(key.key_id()));
    }
}
