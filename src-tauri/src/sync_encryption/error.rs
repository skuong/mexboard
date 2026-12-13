#[derive(Debug, thiserror::Error, PartialEq, Eq)]
pub enum SyncEncryptionError {
    #[error("the value is not in the expected format")]
    Malformed,
    #[error("the clip was sealed with a different sync key")]
    WrongKey,
    #[error("the clip could not be opened: it was changed or damaged")]
    CannotOpen,
    #[error("the clip is too long to sync")]
    ClipTooLong,
    #[error("the system keyring failed: {0}")]
    Keyring(String),
}
