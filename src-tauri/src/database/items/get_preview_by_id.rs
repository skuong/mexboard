use super::super::{Database, Result};
use drizzle::core::expr::eq;

/// The `(image_preview, image)` columns of one row.
type PreviewColumns = (Option<Vec<u8>>, Option<Vec<u8>>);

impl Database {
    /// The small WebP preview of an image item, or `None` if the item doesn't
    /// exist or isn't an image. Falls back to the full image for items saved
    /// without a preview.
    pub fn get_preview_by_id(&self, id: u32) -> Result<Option<Vec<u8>>> {
        let drizzle = self.lock()?;
        let clipboards = &drizzle.schema.clipboards;
        let rows: Vec<PreviewColumns> = drizzle
            .db
            .select((clipboards.image_preview, clipboards.image))
            .from(*clipboards)
            .r#where(eq(clipboards.id, id))
            .all()?;
        Ok(rows
            .into_iter()
            .next()
            .and_then(|(preview, image)| preview.or(image)))
    }
}
