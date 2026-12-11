use super::recorded::{move_existing_to_top, Recorded};
use crate::crypto;
use crate::database::{structs::InsertImageDbParams, Database};

/// Saves a copied image (raw RGBA bytes, width, height) to the history, or
/// moves it to the top if it's already there.
pub fn record_copied_image(image: (Vec<u8>, u32, u32), db: &Database) -> Result<Recorded, String> {
    let (rgba, width, height) = image;
    let hash = crypto::hash_bytes::hash(&rgba);
    if move_existing_to_top(hash, db)? {
        return Ok(Recorded::MovedToTop);
    }

    db.insert_image(InsertImageDbParams {
        hash: hash.as_bytes().to_vec(),
        image: rgba,
        width,
        height,
    })?;
    Ok(Recorded::Added)
}
