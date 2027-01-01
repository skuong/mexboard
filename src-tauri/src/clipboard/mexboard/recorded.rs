use crate::database::{Database, Result};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Recorded {
    Added,
    MovedToTop,
}

pub(super) fn move_existing_to_top(hash: blake3::Hash, database: &Database) -> Result<bool> {
    let Some(id) = database.find_id_by_hash(hash)? else {
        return Ok(false);
    };
    if let Err(error) = database.move_to_top(id) {
        log::error!("Failed to move clipboard item {id} to the top: {error}");
    }
    Ok(true)
}
