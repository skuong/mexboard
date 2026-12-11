use drizzle::error::DrizzleError;

/// What can go wrong in the clipboard database.
#[derive(Debug, thiserror::Error)]
pub enum Error {
    #[error("could not open the database: {0}")]
    Open(#[from] rusqlite::Error),
    #[error("database query failed: {0}")]
    Query(#[from] DrizzleError),
    #[error("the database lock was poisoned by an earlier panic")]
    LockPoisoned,
    #[error("clipboard item {0} doesn't exist")]
    NotFound(u32),
    #[error("could not make a sort key: {0}")]
    SortKey(#[from] jittered_fractional_indexing::Error),
    #[error("could not encode the image: {0}")]
    Image(#[from] image::ImageError),
    #[error("image bytes don't match its {width}x{height} size")]
    ImageSize { width: u32, height: u32 },
}

pub type Result<T> = std::result::Result<T, Error>;

/// Tauri commands return errors to the frontend as strings.
impl From<Error> for String {
    fn from(error: Error) -> Self {
        error.to_string()
    }
}
