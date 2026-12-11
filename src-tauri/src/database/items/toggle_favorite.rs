use super::super::{Database, Error, Result};
use crate::schema::UpdateClipboards;
use drizzle::core::expr::eq;

impl Database {
    /// Flips an item's favorite flag and returns the new value.
    pub fn toggle_is_favorite(&self, id: u32) -> Result<bool> {
        let drizzle = self.lock()?;
        let clipboards = &drizzle.schema.clipboards;

        // Only read the flag: the full row would include the image blob.
        let rows: Vec<(bool,)> = drizzle
            .db
            .select((clipboards.is_favorite,))
            .from(*clipboards)
            .r#where(eq(clipboards.id, id))
            .all()?;
        let (is_favorite,) = rows.into_iter().next().ok_or(Error::NotFound(id))?;

        drizzle
            .db
            .update(*clipboards)
            .set(UpdateClipboards::default().with_is_favorite(!is_favorite))
            .r#where(eq(clipboards.id, id))
            .execute()?;

        Ok(!is_favorite)
    }
}
