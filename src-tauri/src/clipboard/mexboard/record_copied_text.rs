use super::recorded::{move_existing_to_top, Recorded};
use crate::crypto;
use crate::database::{structs::InsertTextDbParams, Database};

/// Saves copied text to the history, or moves it to the top if it's already there.
pub fn record_copied_text(text: String, db: &Database) -> Result<Recorded, String> {
    let hash = crypto::hash_bytes::hash(text.as_bytes());
    if move_existing_to_top(hash, db)? {
        return Ok(Recorded::MovedToTop);
    }

    db.insert_text(InsertTextDbParams {
        content: text,
        hash: hash.as_bytes().to_vec(),
    })?;
    Ok(Recorded::Added)
}
