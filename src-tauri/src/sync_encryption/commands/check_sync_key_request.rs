use serde::Serialize;
use tauri::{command, AppHandle, Manager};

use crate::sync_encryption::account_key_id::record_account_key_id;
use crate::sync_encryption::server_api::SyncServer;
use crate::sync_encryption::state::SyncEncryptionState;

use super::publish_status;

#[derive(Serialize, specta::Type)]
#[serde(rename_all = "kebab-case")]
pub enum KeyRequestOutcome {
    Waiting,
    Approved,
    Denied,
    Ended,
}

#[command]
#[specta::specta]
pub async fn check_sync_key_request(
    app: AppHandle,
    server: SyncServer,
) -> Result<KeyRequestOutcome, String> {
    let state = app.state::<SyncEncryptionState>();
    let Some(request_id) = state.pending_request_summary().map(|request| request.id) else {
        return Ok(KeyRequestOutcome::Ended);
    };
    let Some(answer) = server.take_key_request_answer(&request_id).await? else {
        state.take_pending_request(&request_id);
        return Ok(KeyRequestOutcome::Ended);
    };
    if answer.status == "pending" {
        return Ok(KeyRequestOutcome::Waiting);
    }
    let Some(pending) = state.take_pending_request(&request_id) else {
        return Ok(KeyRequestOutcome::Ended);
    };
    let sealed_key = match (answer.status.as_str(), answer.sealed_key) {
        ("approved", Some(sealed_key)) => sealed_key,
        _ => return Ok(KeyRequestOutcome::Denied),
    };

    let key = pending
        .secret
        .open_sealed_key(&sealed_key)
        .map_err(|error| error.to_string())?;
    let account_key_id = server.account_key_id().await?;
    if account_key_id.as_deref() != Some(key.key_id().as_str()) {
        return Err("The key sent doesn't match this account's key".into());
    }
    record_account_key_id(&state, account_key_id)
        .await
        .map_err(|error| error.to_string())?;
    state.set_unconfirmed_key(Some(key));
    publish_status(&app);
    Ok(KeyRequestOutcome::Approved)
}
