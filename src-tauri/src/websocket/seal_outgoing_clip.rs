use super::connection::SealedClip;
use crate::sync_encryption::sealed_clip::seal_clip;
use crate::sync_encryption::state::{AccountEncryption, SyncEncryptionState};

pub fn seal_outgoing_clip(
    encryption: &SyncEncryptionState,
    text: &str,
) -> Result<SealedClip, String> {
    if let Some(key) = encryption.usable_key() {
        let content = seal_clip(&key, text).map_err(|error| error.to_string())?;
        return Ok(SealedClip {
            content,
            is_encrypted: true,
        });
    }
    if encryption.allows_plain_text() {
        return Ok(SealedClip {
            content: text.to_owned(),
            is_encrypted: false,
        });
    }
    Err(match encryption.account() {
        AccountEncryption::Unknown => "The encryption setting isn't known yet",
        AccountEncryption::On { .. } => "Waiting for approval to get the sync key",
        AccountEncryption::Off => {
            "Encryption was turned off on another device. Turn it off here too to send clips"
        }
    }
    .into())
}
