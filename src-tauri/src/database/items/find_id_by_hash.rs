use super::super::{Database, Result};
use crate::clipboard::OnlyIdSelectClipboards;
use drizzle::core::expr::eq;

impl Database {
    /// The id of the item with this content hash, or `None` if it isn't in the
    /// history.
    pub fn find_id_by_hash(&self, hash: blake3::Hash) -> Result<Option<u32>> {
        let drizzle = self.lock()?;
        let clipboards = &drizzle.schema.clipboards;
        let rows: Vec<OnlyIdSelectClipboards> = drizzle
            .db
            .select((clipboards.id,))
            .from(*clipboards)
            .r#where(eq(clipboards.hash, hash.as_bytes()))
            .all()?;
        Ok(rows.first().map(|row| row.id))
    }
}
