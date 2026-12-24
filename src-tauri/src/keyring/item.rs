/// Each secret Mexboard keeps in the keyring. The service and account are
/// what earlier versions saved them under, so renaming one loses that secret.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum KeyringItem {
    SessionToken,
    SyncKey,
    /// Saved only after the user turned encryption off on this device.
    SyncEncryptionTurnedOffHere,
}

const SERVICE: &str = "com.mexboard";

impl KeyringItem {
    pub fn service(self) -> &'static str {
        SERVICE
    }

    pub fn account(self) -> &'static str {
        match self {
            Self::SessionToken => "session_token",
            Self::SyncKey => "sync_key",
            Self::SyncEncryptionTurnedOffHere => "sync_encryption_turned_off_here",
        }
    }
}
