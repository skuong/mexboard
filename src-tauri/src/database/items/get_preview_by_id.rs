use super::super::{Database, Result};
use drizzle::core::expr::eq;

impl Database {
    /// The small WebP preview of an image item, or `None` if the item doesn't
    /// exist or isn't an image. Falls back to the full image for items saved
    /// without a preview, and only then reads it.
    pub fn get_preview_by_id(&self, id: u32) -> Result<Option<Vec<u8>>> {
        let preview_row = {
            let drizzle = self.lock()?;
            let images = &drizzle.schema.clipboard_images;
            let rows: Vec<(Option<Vec<u8>>,)> = drizzle
                .db
                .select((images.image_preview,))
                .from(*images)
                .r#where(eq(images.clipboard_id, id))
                .all()?;
            rows.into_iter().next()
        };
        match preview_row {
            None => Ok(None),
            Some((Some(preview),)) => Ok(Some(preview)),
            Some((None,)) => self.get_image_by_id(id),
        }
    }
}
