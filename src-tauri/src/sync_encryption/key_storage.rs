//! Keeps the sync key in the system keyring, next to the session token, along
//! with whether the user turned encryption off on this device.

use keyring_core::{Entry, Error};

use super::{SyncEncryptionError, SyncKey};

const SERVICE: &str = "com.mexboard";
const SYNC_KEY: &str = "sync_key";
const TURNED_OFF_HERE: &str = "sync_encryption_turned_off_here";

fn entry(name: &str) -> Result<Entry, SyncEncryptionError> {
    Entry::new(SERVICE, name).map_err(keyring_error)
}

fn keyring_error(error: Error) -> SyncEncryptionError {
    SyncEncryptionError::Keyring(error.to_string())
}

fn load(name: &str) -> Result<Option<String>, SyncEncryptionError> {
    match entry(name)?.get_password() {
        Ok(text) => Ok(Some(text)),
        Err(Error::NoEntry) => Ok(None),
        Err(error) => Err(keyring_error(error)),
    }
}

fn delete(name: &str) -> Result<(), SyncEncryptionError> {
    match entry(name)?.delete_credential() {
        Ok(()) | Err(Error::NoEntry) => Ok(()),
        Err(error) => Err(keyring_error(error)),
    }
}

/// The stored key, or None when this device has none.
pub fn load_sync_key() -> Result<Option<SyncKey>, SyncEncryptionError> {
    load(SYNC_KEY)?
        .map(|text| SyncKey::from_base64url(&text))
        .transpose()
}

pub fn save_sync_key(key: &SyncKey) -> Result<(), SyncEncryptionError> {
    entry(SYNC_KEY)?
        .set_password(&key.to_base64url())
        .map_err(keyring_error)
}

pub fn delete_sync_key() -> Result<(), SyncEncryptionError> {
    delete(SYNC_KEY)
}

/// Whether the user turned encryption off on this device. Only then does it
/// send plain text, whatever the server says.
pub fn load_turned_off_here() -> Result<bool, SyncEncryptionError> {
    Ok(load(TURNED_OFF_HERE)?.is_some())
}

pub fn save_turned_off_here(turned_off_here: bool) -> Result<(), SyncEncryptionError> {
    if turned_off_here {
        entry(TURNED_OFF_HERE)?
            .set_password("yes")
            .map_err(keyring_error)
    } else {
        delete(TURNED_OFF_HERE)
    }
}
