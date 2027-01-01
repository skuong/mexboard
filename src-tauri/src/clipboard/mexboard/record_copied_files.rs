use std::path::PathBuf;

use super::recorded::{move_existing_to_top, Recorded};
use crate::clipboard::copied_files::{copied_files_hash, paths_to_content};
use crate::database::{structs::InsertFilesDbParams, Database, Result};

pub fn record_copied_files(paths: &[PathBuf], database: &Database) -> Result<Recorded> {
    let hash = copied_files_hash(paths);
    if move_existing_to_top(hash, database)? {
        return Ok(Recorded::MovedToTop);
    }
    database.insert_files(InsertFilesDbParams {
        paths: paths_to_content(paths),
        hash: hash.as_bytes().to_vec(),
    })?;
    Ok(Recorded::Added)
}
