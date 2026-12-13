//! Keeps the sync key in the system keyring, next to the session token.

use keyring_core::{Entry, Error};

use super::{SyncEncryptionError, SyncKey};

const SERVICE: &str = "com.mexboard";
const ACCOUNT: &str = "sync_key";

fn entry() -> Result<Entry, SyncEncryptionError> {
    Entry::new(SERVICE, ACCOUNT).map_err(|error| SyncEncryptionError::Keyring(error.to_string()))
}

/// The stored key, or None when this device has none.
pub fn load_sync_key() -> Result<Option<SyncKey>, SyncEncryptionError> {
    match entry()?.get_password() {
        Ok(text) => SyncKey::from_base64url(&text).map(Some),
        Err(Error::NoEntry) => Ok(None),
        Err(error) => Err(SyncEncryptionError::Keyring(error.to_string())),
    }
}

pub fn save_sync_key(key: &SyncKey) -> Result<(), SyncEncryptionError> {
    entry()?
        .set_password(&key.to_base64url())
        .map_err(|error| SyncEncryptionError::Keyring(error.to_string()))
}

pub fn delete_sync_key() -> Result<(), SyncEncryptionError> {
    match entry()?.delete_credential() {
        Ok(()) | Err(Error::NoEntry) => Ok(()),
        Err(error) => Err(SyncEncryptionError::Keyring(error.to_string())),
    }
}
