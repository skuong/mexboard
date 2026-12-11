use super::super::{Database, Result};
use drizzle::core::expr::eq;

impl Database {
    /// Deletes an item. Deleting an item that doesn't exist is not an error.
    pub fn delete(&self, id: u32) -> Result<()> {
        let drizzle = self.lock()?;
        let clipboards = &drizzle.schema.clipboards;
        drizzle
            .db
            .delete(*clipboards)
            .r#where(eq(clipboards.id, id))
            .execute()?;
        Ok(())
    }
}
