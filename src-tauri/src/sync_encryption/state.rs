use std::sync::Mutex;

pub use super::pending_key_request::{PendingKeyRequest, PendingKeyRequestSummary};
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

/// This device's encryption state, shared as Tauri state.
#[derive(Default)]
pub struct SyncEncryptionState {
    local_key: Mutex<Option<SyncKey>>,
    account: Mutex<AccountEncryption>,
    pending_request: Mutex<Option<PendingKeyRequest>>,
    /// A key another device sent, kept until the user checks its code.
    unconfirmed_key: Mutex<Option<SyncKey>>,
    /// True once the user turned encryption off on this device.
    turned_off_here: Mutex<bool>,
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
        self.local_key().filter(|key| self.is_account_key(key))
    }

    /// The key another device approved this one with, while it is the
    /// account's current key and the user hasn't checked its security code.
    pub fn unconfirmed_key(&self) -> Option<SyncKey> {
        let key = self.unconfirmed_key.lock().unwrap().clone();
        key.filter(|key| self.is_account_key(key))
    }

    pub fn set_unconfirmed_key(&self, key: Option<SyncKey>) {
        *self.unconfirmed_key.lock().unwrap() = key;
    }

    pub fn turned_off_here(&self) -> bool {
        *self.turned_off_here.lock().unwrap()
    }

    pub fn set_turned_off_here(&self, turned_off_here: bool) {
        *self.turned_off_here.lock().unwrap() = turned_off_here;
    }

    /// Plain text is sent and accepted only when encryption is off because
    /// the user turned it off here. The server saying it is off isn't enough:
    /// a dishonest server could say so to read clips.
    pub fn allows_plain_text(&self) -> bool {
        self.account() == AccountEncryption::Off && self.turned_off_here()
    }

    pub fn set_pending_request(&self, request: Option<PendingKeyRequest>) {
        *self.pending_request.lock().unwrap() = request;
    }

    pub fn pending_request_summary(&self) -> Option<PendingKeyRequestSummary> {
        let pending = self.pending_request.lock().unwrap();
        pending.as_ref().map(PendingKeyRequest::summary)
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

    fn is_account_key(&self, key: &SyncKey) -> bool {
        matches!(self.account(), AccountEncryption::On { key_id } if key.key_id() == key_id)
    }
}
