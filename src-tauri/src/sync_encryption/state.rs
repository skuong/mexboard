use std::sync::Mutex;

pub use super::pending_key_request::{PendingKeyRequest, PendingKeyRequestSummary};
use super::SyncKey;

#[derive(Clone, Debug, Default, PartialEq, Eq)]
pub enum AccountEncryption {
    #[default]
    Unknown,
    Off,
    On {
        key_id: String,
    },
}

#[derive(Default)]
pub struct SyncEncryptionState {
    local_key: Mutex<Option<SyncKey>>,
    account: Mutex<AccountEncryption>,
    pending_request: Mutex<Option<PendingKeyRequest>>,
    unconfirmed_key: Mutex<Option<SyncKey>>,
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

    pub fn usable_key(&self) -> Option<SyncKey> {
        self.local_key().filter(|key| self.is_account_key(key))
    }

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
