use super::super::{Database, Result};
use crate::clipboard::PartialSelectClipboards;
use drizzle::core::expr::eq;

impl Database {
    /// The item without its image bytes, or `None` if it doesn't exist.
    pub fn get_summary_by_id(&self, id: u32) -> Result<Option<PartialSelectClipboards>> {
        let drizzle = self.lock()?;
        let clipboards = &drizzle.schema.clipboards;
        let rows: Vec<PartialSelectClipboards> = drizzle
            .db
            .select(PartialSelectClipboards::Select)
            .from(*clipboards)
            .r#where(eq(clipboards.id, id))
            .all()?;
        Ok(rows.into_iter().next())
    }
}
