use super::super::{Database, Result};
use drizzle::core::expr::eq;

impl Database {
    pub fn get_image_by_id(&self, id: u32) -> Result<Option<Vec<u8>>> {
        let drizzle = self.lock()?;
        let images = &drizzle.schema.clipboard_images;
        let rows: Vec<(Vec<u8>,)> = drizzle
            .db
            .select((images.image,))
            .from(*images)
            .r#where(eq(images.clipboard_id, id))
            .all()?;
        Ok(rows.into_iter().next().map(|(image,)| image))
    }
}
