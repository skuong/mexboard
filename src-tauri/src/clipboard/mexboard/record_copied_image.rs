use super::recorded::{move_existing_to_top, Recorded};
use super::ClipboardImage;
use crate::crypto;
use crate::database::{structs::InsertImageDbParams, Database, Result};

pub fn record_copied_image(image: ClipboardImage, database: &Database) -> Result<Recorded> {
    let hash = crypto::hash_bytes::hash(&image.rgba);
    if move_existing_to_top(hash, database)? {
        return Ok(Recorded::MovedToTop);
    }

    database.insert_image(InsertImageDbParams {
        hash: hash.as_bytes().to_vec(),
        image: image.rgba,
        width: image.width,
        height: image.height,
    })?;
    Ok(Recorded::Added)
}
