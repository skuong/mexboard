use super::super::structs::InsertImageDbParams;
use super::super::{Database, Error, Result};
use super::sort_order::sort_order_above_top;
use crate::clipboard::OnlyIdSelectClipboards;
use crate::schema::InsertClipboards;
use chrono::Utc;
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
        let sort_order = sort_order_above_top(&drizzle)?;
        let now = Utc::now().to_rfc3339();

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
            .with_image(image_webp)
            .with_image_preview(preview_webp)
            .with_width(width)
            .with_height(height)])
            .returning(OnlyIdSelectClipboards::Select)
            .get()?;

        Ok(clipboard.id)
    }
}

fn encode_webp(image: &DynamicImage) -> Result<Vec<u8>> {
    let mut bytes = Vec::new();
    image.write_to(&mut Cursor::new(&mut bytes), ImageFormat::WebP)?;
    Ok(bytes)
}
