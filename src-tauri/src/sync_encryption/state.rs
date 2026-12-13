use std::sync::Mutex;

use super::key_transfer::KeyRequestSecret;
use super::SyncKey;

/// Whether the account uses end-to-end encryption, as the server last said.
#[derive(Clone, Debug, Default, PartialEq, Eq)]
pub enum AccountEncryption {
    /// Not heard from the server yet. Nothing is sent until it is known.
    #[default]
    Unknown,
    Off,
    On {
        key_id: String,
    },
}

/// A key request this device made and is waiting on.
pub struct PendingKeyRequest {
    pub id: String,
    pub secret: KeyRequestSecret,
}

/// This device's encryption state, shared as Tauri state.
#[derive(Default)]
pub struct SyncEncryptionState {
    local_key: Mutex<Option<SyncKey>>,
    account: Mutex<AccountEncryption>,
    pending_request: Mutex<Option<PendingKeyRequest>>,
}

impl SyncEncryptionState {
    pub fn local_key(&self) -> Option<SyncKey> {
        self.local_key.lock().unwrap().clone()
    }

    pub fn set_local_key(&self, key: Option<SyncKey>) {
        *self.local_key.lock().unwrap() = key;
    }

    pub fn account(&self) -> AccountEncryption {
        self.account.lock().unwrap().clone()
    }

    pub fn set_account(&self, account: AccountEncryption) {
        *self.account.lock().unwrap() = account;
    }

    /// The key to seal and open clips with: this device's key, when it is the
    /// account's current one. None while the account's encryption is off,
    /// unknown, or this device still waits for approval.
    pub fn usable_key(&self) -> Option<SyncKey> {
        let AccountEncryption::On { key_id } = self.account() else {
            return None;
        };
        self.local_key().filter(|key| key.key_id() == key_id)
    }

    pub fn set_pending_request(&self, request: Option<PendingKeyRequest>) {
        *self.pending_request.lock().unwrap() = request;
    }

    pub fn take_pending_request(&self) -> Option<PendingKeyRequest> {
        self.pending_request.lock().unwrap().take()
    }
}
