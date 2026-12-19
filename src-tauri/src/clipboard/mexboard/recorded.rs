use crate::database::{Database, Result};

/// What recording copied text or an image did to the history.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Recorded {
    /// The content was new and was added.
    Added,
    /// The content was already in the history and was moved to the top.
    MovedToTop,
}

/// If content with this hash is already in the history, moves it to the top
/// and returns `true`. Returns `false` when the content is new.
pub(super) fn move_existing_to_top(hash: blake3::Hash, database: &Database) -> Result<bool> {
    let Some(id) = database.find_id_by_hash(hash)? else {
        return Ok(false);
    };
    // Failing to reorder shouldn't fail the copy: the content is already saved.
    if let Err(error) = database.move_to_top(id) {
        log::error!("Failed to move clipboard item {id} to the top: {error}");
    }
    Ok(true)
}
