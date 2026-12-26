use super::super::{Database, Result};
use crate::schema::SelectClipboards;
use drizzle::core::expr::eq;

impl Database {
    pub fn get_clipboard_by_id(&self, id: u32) -> Result<Option<SelectClipboards>> {
        let drizzle = self.lock()?;
        let clipboards = &drizzle.schema.clipboards;
        let rows: Vec<SelectClipboards> = drizzle
            .db
            .select(())
            .from(*clipboards)
            .r#where(eq(clipboards.id, id))
            .all()?;
        Ok(rows.into_iter().next())
    }
}
