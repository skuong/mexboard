#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum KeyringItem {
    SessionToken,
    SyncKey,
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
