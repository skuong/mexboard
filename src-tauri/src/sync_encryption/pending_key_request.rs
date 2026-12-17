use super::key_transfer::KeyRequestSecret;

/// A key request this device made and is waiting on.
pub struct PendingKeyRequest {
    pub id: String,
    pub secret: KeyRequestSecret,
    pub pairing_code: String,
    /// Milliseconds since the Unix epoch, as the server sent it.
    pub expires_at: f64,
}

/// What can be shown about the waiting request: everything but its secret.
#[derive(Clone, Debug, PartialEq)]
pub struct PendingKeyRequestSummary {
    pub id: String,
    pub pairing_code: String,
    pub expires_at: f64,
}

impl PendingKeyRequest {
    pub fn summary(&self) -> PendingKeyRequestSummary {
        PendingKeyRequestSummary {
            id: self.id.clone(),
            pairing_code: self.pairing_code.clone(),
            expires_at: self.expires_at,
        }
    }
}
