//! The waiting request is only removed by an answer for that same request.

use super::key_transfer::KeyRequestSecret;
use super::state::{PendingKeyRequest, SyncEncryptionState};

fn waiting_on(id: &str) -> SyncEncryptionState {
    let state = SyncEncryptionState::default();
    state.set_pending_request(Some(PendingKeyRequest {
        id: id.into(),
        secret: KeyRequestSecret::generate(),
        pairing_code: "123456".into(),
        expires_at: 1_000.0,
    }));
    state
}

#[test]
fn an_answer_for_another_request_leaves_the_waiting_one() {
    let state = waiting_on("new");
    assert!(state.take_pending_request("old").is_none());
    assert_eq!(
        state.pending_request_summary().map(|request| request.id),
        Some("new".into())
    );
}

#[test]
fn an_answer_for_the_waiting_request_removes_it() {
    let state = waiting_on("new");
    assert!(state.take_pending_request("new").is_some());
    assert!(state.pending_request_summary().is_none());
}
