use super::key_storage::save_turned_off_here;
use super::state::{AccountEncryption, SyncEncryptionState};
use super::SyncEncryptionError;

/// Records the account's key id as the server gave it, None meaning off.
/// Encryption being on again ends an earlier choice to turn it off here, so a
/// later "off" from the server needs the user's word on this device again.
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
