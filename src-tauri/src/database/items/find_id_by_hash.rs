use crate::clipboard::OnlyIdSelectClipboards;

use super::super::utils::*;
use super::super::Database;
use drizzle::core::expr::eq;

impl Database {
    /// The id of the item with this content hash, or `None` if it isn't in the
    /// history. Database errors are returned as errors, not as "not found".
    pub fn find_id_by_hash(&self, hash: blake3::Hash) -> Result<Option<u32>, String> {
        let drizzle = self.lock()?;
        let clipboards = &drizzle.schema.clipboards;

        let rows: Vec<OnlyIdSelectClipboards> = drizzle
            .db
            .select((clipboards.id,))
            .from(*clipboards)
            .r#where(eq(clipboards.hash, hash.as_bytes()))
            .all()
            .map_err(error_to_string)?;

        Ok(rows.first().map(|row| row.id))
    }
}
