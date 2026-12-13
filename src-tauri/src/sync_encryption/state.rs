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
    pub pairing_code: String,
    /// Milliseconds since the Unix epoch, as the server sent it.
    pub expires_at: f64,
}

/// What can be shown about the waiting request: everything but its secret.
#[derive(Clone, Debug, PartialEq)]
pub struct PendingKeyRequestSummary {
    pub id: String,
    pub pairing_code: String,
    pub expires_at: f64,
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

    pub fn pending_request_summary(&self) -> Option<PendingKeyRequestSummary> {
        let pending = self.pending_request.lock().unwrap();
        pending.as_ref().map(|request| PendingKeyRequestSummary {
            id: request.id.clone(),
            pairing_code: request.pairing_code.clone(),
            expires_at: request.expires_at,
        })
    }

    /// Takes the waiting request, but only if it is still the one with this
    /// id: an answer to a request this device replaced is ignored.
    pub fn take_pending_request(&self, id: &str) -> Option<PendingKeyRequest> {
        let mut pending = self.pending_request.lock().unwrap();
        if pending.as_ref().is_some_and(|request| request.id == id) {
            pending.take()
        } else {
            None
        }
    }
}
