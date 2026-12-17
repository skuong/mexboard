//! What this device trusts without the user's word: not the server saying
//! encryption is off, and not a key the server passed on from an approval.

use super::state::{AccountEncryption, SyncEncryptionState};
use super::status::SyncEncryptionStatus;
use super::SyncKey;

fn account_on(key: &SyncKey) -> AccountEncryption {
    AccountEncryption::On {
        key_id: key.key_id(),
    }
}

#[test]
fn the_server_saying_off_does_not_allow_plain_text() {
    let state = SyncEncryptionState::default();
    let key = SyncKey::generate();
    state.set_local_key(Some(key.clone()));
    state.set_account(account_on(&key));
    state.set_account(AccountEncryption::Off);
    assert!(!state.allows_plain_text());
    assert_eq!(
        SyncEncryptionStatus::of(&state),
        SyncEncryptionStatus::TurnedOffElsewhere
    );
}

#[test]
fn turning_encryption_off_here_allows_plain_text() {
    let state = SyncEncryptionState::default();
    state.set_turned_off_here(true);
    state.set_account(AccountEncryption::Off);
    assert!(state.allows_plain_text());
    assert_eq!(SyncEncryptionStatus::of(&state), SyncEncryptionStatus::Off);
}

#[test]
fn plain_text_is_never_allowed_while_encryption_is_on() {
    let state = SyncEncryptionState::default();
    state.set_turned_off_here(true);
    state.set_account(account_on(&SyncKey::generate()));
    assert!(!state.allows_plain_text());
}

#[test]
fn an_approved_key_is_not_used_until_its_code_is_confirmed() {
    let state = SyncEncryptionState::default();
    let key = SyncKey::generate();
    state.set_account(account_on(&key));
    state.set_unconfirmed_key(Some(key.clone()));
    assert!(state.usable_key().is_none());
    assert!(matches!(
        SyncEncryptionStatus::of(&state),
        SyncEncryptionStatus::CheckSecurityCode { .. }
    ));

    state.set_local_key(state.unconfirmed_key());
    state.set_unconfirmed_key(None);
    assert_eq!(state.usable_key(), Some(key));
}

#[test]
fn an_approved_key_for_an_older_account_key_is_ignored() {
    let state = SyncEncryptionState::default();
    state.set_unconfirmed_key(Some(SyncKey::generate()));
    state.set_account(account_on(&SyncKey::generate()));
    assert!(state.unconfirmed_key().is_none());
    assert_eq!(
        SyncEncryptionStatus::of(&state),
        SyncEncryptionStatus::NeedsApproval
    );
}
