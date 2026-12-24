//! Mexboard's secrets in the system keyring: the sign-in session and the sync
//! key. A keyring call can wait a long time, such as while the desktop asks
//! the user to unlock the keyring, so every call runs on a thread meant for
//! blocking work, never on the main thread or on the threads that run
//! async commands.

mod item;
mod platform_store;

pub use item::KeyringItem;
pub use platform_store::use_platform_store;

use keyring_core::{Entry, Error};
use zeroize::Zeroizing;

#[derive(Debug, thiserror::Error)]
pub enum KeyringError {
    #[error("the system keyring failed: {0}")]
    Failed(String),
    #[error("the system keyring stopped before it answered")]
    Stopped,
}

/// The saved value, or None when nothing is saved for the item.
pub async fn read(item: KeyringItem) -> Result<Option<Zeroizing<String>>, KeyringError> {
    run_off_async_threads(move || match entry(item)?.get_password() {
        Ok(value) => Ok(Some(Zeroizing::new(value))),
        Err(Error::NoEntry) => Ok(None),
        Err(error) => Err(failed(error)),
    })
    .await
}

pub async fn save(item: KeyringItem, value: Zeroizing<String>) -> Result<(), KeyringError> {
    run_off_async_threads(move || entry(item)?.set_password(&value).map_err(failed)).await
}

/// Removing an item that was never saved succeeds.
pub async fn remove(item: KeyringItem) -> Result<(), KeyringError> {
    run_off_async_threads(move || match entry(item)?.delete_credential() {
        Ok(()) | Err(Error::NoEntry) => Ok(()),
        Err(error) => Err(failed(error)),
    })
    .await
}

/// A panic inside the keyring crate ends only this call, as `Stopped`, where
/// on the main thread it would end the app.
async fn run_off_async_threads<T: Send + 'static>(
    keyring_call: impl FnOnce() -> Result<T, KeyringError> + Send + 'static,
) -> Result<T, KeyringError> {
    tauri::async_runtime::spawn_blocking(keyring_call)
        .await
        .map_err(|_| KeyringError::Stopped)?
}

fn entry(item: KeyringItem) -> Result<Entry, KeyringError> {
    Entry::new(item.service(), item.account()).map_err(failed)
}

/// Keeps only the message, because some keyring errors carry the secret's bytes.
fn failed(error: Error) -> KeyringError {
    KeyringError::Failed(error.to_string())
}

#[cfg(test)]
#[path = "keyring_tests.rs"]
mod tests;

#[cfg(all(test, target_os = "linux"))]
mod blocking_calls_tests;
