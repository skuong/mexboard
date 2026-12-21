use super::super::structs::InsertImageDbParams;
use super::super::{timestamp_now, Database, Error, Result};
use super::sort_order::sort_order_above_top;
use crate::clipboard::OnlyIdSelectClipboards;
use crate::schema::{InsertClipboardImages, InsertClipboards};
use image::{DynamicImage, ImageFormat, RgbaImage};
use std::io::Cursor;

/// Longest side of the preview shown in the history list.
const PREVIEW_SIZE: u32 = 400;

impl Database {
    /// Adds an image to the top of the history and returns its id. Stores the
    /// image and a small preview as WebP.
    pub fn insert_image(&self, params: InsertImageDbParams) -> Result<u32> {
        let InsertImageDbParams {
            hash,
            image,
            width,
            height,
        } = params;

        // Encode first: it's slow, and other database work shouldn't wait on it.
        let image = RgbaImage::from_raw(width, height, image)
            .map(DynamicImage::ImageRgba8)
            .ok_or(Error::ImageSize { width, height })?;
        let image_webp = encode_webp(&image)?;
        let preview_webp = encode_webp(&image.thumbnail(PREVIEW_SIZE, PREVIEW_SIZE))?;

        let drizzle = self.lock()?;
        // The item and its image are saved together or not at all.
        let transaction = drizzle.db.conn().unchecked_transaction()?;
        let sort_order = sort_order_above_top(&drizzle)?;
        let now = timestamp_now();

        let clipboard: OnlyIdSelectClipboards = drizzle
            .db
            .insert(drizzle.schema.clipboards)
            .values([InsertClipboards::new(
                sort_order,
                hash,
                false,
                false,
                false,
                now.clone(),
                now,
            )
            .with_width(width)
            .with_height(height)])
            .returning(OnlyIdSelectClipboards::Select)
            .get()?;
        drizzle
            .db
            .insert(drizzle.schema.clipboard_images)
            .values([InsertClipboardImages::new(image_webp)
                .with_clipboard_id(clipboard.id)
                .with_image_preview(preview_webp)])
            .execute()?;
        transaction.commit()?;

        Ok(clipboard.id)
    }
}

fn encode_webp(image: &DynamicImage) -> Result<Vec<u8>> {
    let mut bytes = Vec::new();
    image.write_to(&mut Cursor::new(&mut bytes), ImageFormat::WebP)?;
    Ok(bytes)
}
