use super::{failed, run_off_async_threads, KeyringError, KeyringItem};

#[test]
fn a_panicking_keyring_call_becomes_an_error() {
    let outcome = tauri::async_runtime::block_on(run_off_async_threads(|| -> Result<(), _> {
        panic!("a keyring crate's lock was poisoned")
    }));
    assert!(matches!(outcome, Err(KeyringError::Stopped)));
}

#[test]
fn keeps_the_accounts_that_earlier_versions_saved_under() {
    let saved_under = [
        (KeyringItem::SessionToken, "session_token"),
        (KeyringItem::SyncKey, "sync_key"),
        (
            KeyringItem::SyncEncryptionTurnedOffHere,
            "sync_encryption_turned_off_here",
        ),
    ];
    for (item, account) in saved_under {
        assert_eq!((item.service(), item.account()), ("com.mexboard", account));
    }
}

#[test]
fn an_error_never_repeats_the_secrets_bytes() {
    let unreadable_secret = b"my secret \xff".to_vec();
    let message = failed(keyring_core::Error::BadEncoding(unreadable_secret)).to_string();
    assert!(!message.contains("my secret"), "{message}");
    assert!(!message.contains("109"), "{message}");
}
