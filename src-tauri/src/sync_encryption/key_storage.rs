//! Keeps the sync key in the system keyring, next to the session token, along
//! with whether the user turned encryption off on this device.

use zeroize::Zeroizing;

use super::{SyncEncryptionError, SyncKey};
use crate::keyring::{self, KeyringError, KeyringItem};

/// What earlier versions saved for "turned off here". Only its presence counts.
const TURNED_OFF_HERE_MARK: &str = "yes";

impl From<KeyringError> for SyncEncryptionError {
    fn from(error: KeyringError) -> Self {
        Self::Keyring(error.to_string())
    }
}

/// The stored key, or None when this device has none.
pub async fn load_sync_key() -> Result<Option<SyncKey>, SyncEncryptionError> {
    let Some(text) = keyring::read(KeyringItem::SyncKey).await? else {
        return Ok(None);
    };
    SyncKey::from_base64url(&text).map(Some)
}

pub async fn save_sync_key(key: &SyncKey) -> Result<(), SyncEncryptionError> {
    let text = Zeroizing::new(key.to_base64url());
    Ok(keyring::save(KeyringItem::SyncKey, text).await?)
}

pub async fn delete_sync_key() -> Result<(), SyncEncryptionError> {
    Ok(keyring::remove(KeyringItem::SyncKey).await?)
}

/// Whether the user turned encryption off on this device. Only then does it
/// send plain text, whatever the server says.
pub async fn load_turned_off_here() -> Result<bool, SyncEncryptionError> {
    let mark = keyring::read(KeyringItem::SyncEncryptionTurnedOffHere).await?;
    Ok(mark.is_some())
}

pub async fn save_turned_off_here(turned_off_here: bool) -> Result<(), SyncEncryptionError> {
    let item = KeyringItem::SyncEncryptionTurnedOffHere;
    if turned_off_here {
        let mark = Zeroizing::new(TURNED_OFF_HERE_MARK.to_string());
        Ok(keyring::save(item, mark).await?)
    } else {
        Ok(keyring::remove(item).await?)
    }
}
