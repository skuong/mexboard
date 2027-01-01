use super::key_storage::save_turned_off_here;
use super::state::{AccountEncryption, SyncEncryptionState};
use super::SyncEncryptionError;

pub async fn record_account_key_id(
    state: &SyncEncryptionState,
    key_id: Option<String>,
) -> Result<(), SyncEncryptionError> {
    match key_id {
        Some(key_id) => {
            if state.turned_off_here() {
                save_turned_off_here(false).await?;
                state.set_turned_off_here(false);
            }
            state.set_account(AccountEncryption::On { key_id });
        }
        None => state.set_account(AccountEncryption::Off),
    }
    Ok(())
}
