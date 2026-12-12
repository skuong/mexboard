use serde::Serialize;

/// What can go wrong when talking to KLIPY. Sent to the frontend tagged by
/// `kind`, so the GIF tab can show a message that fits.
#[derive(Debug, thiserror::Error, Serialize, specta::Type)]
#[serde(tag = "kind", content = "message", rename_all = "camelCase")]
pub enum KlipyError {
    #[error("no KLIPY API key was set when this build was made")]
    MissingApiKey,
    #[error("KLIPY rejected the API key")]
    InvalidApiKey,
    #[error("too many requests to KLIPY, try again in a moment")]
    RateLimited,
    #[error("couldn't reach KLIPY: {0}")]
    Network(String),
    #[error("KLIPY returned an unexpected response: {0}")]
    BadResponse(String),
}
