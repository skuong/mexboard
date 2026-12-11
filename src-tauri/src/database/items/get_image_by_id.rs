use super::super::{Database, Result};
use drizzle::core::expr::eq;

impl Database {
    /// The WebP image of an item, or `None` if the item doesn't exist or isn't
    /// an image.
    pub fn get_image_by_id(&self, id: u32) -> Result<Option<Vec<u8>>> {
        let drizzle = self.lock()?;
        let clipboards = &drizzle.schema.clipboards;
        let rows: Vec<(Option<Vec<u8>>,)> = drizzle
            .db
            .select((clipboards.image,))
            .from(*clipboards)
            .r#where(eq(clipboards.id, id))
            .all()?;
        Ok(rows.into_iter().next().and_then(|(image,)| image))
    }
}
