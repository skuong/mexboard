use super::super::{Database, Result};
use crate::clipboard::PartialSelectClipboards;
use drizzle::core::expr::eq;

impl Database {
    /// Leaves out the image bytes.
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
