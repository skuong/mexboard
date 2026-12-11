use std::io::Cursor;

use super::super::utils::*;
use super::super::Database;
use crate::clipboard::OnlyIdSelectClipboards;
use crate::database::items::sort_order::sort_order_above_top;
use crate::database::structs::InsertImageDbParams;
use crate::schema::InsertClipboards;
use chrono::Utc;
use image::DynamicImage;
use image::Rgba;
use image::{ImageBuffer, ImageFormat};

impl Database {
    pub fn insert_image(&self, params: InsertImageDbParams) -> Result<u32, String> {
        // Encode first: it's slow, and other database work shouldn't wait on it.
        let dynamic_image =
            ImageBuffer::<Rgba<u8>, _>::from_raw(params.width, params.height, params.image)
                .map(DynamicImage::ImageRgba8)
                .ok_or_else(|| "Failed to create image buffer from raw bytes".to_string())?;

        let mut image_webp = Vec::new();
        dynamic_image
            .write_to(&mut Cursor::new(&mut image_webp), ImageFormat::WebP)
            .map_err(|err| format!("Failed to encode image to WebP: {}", err))?;

        let mut preview_webp = Vec::new();
        dynamic_image
            .thumbnail(400, 400)
            .write_to(&mut Cursor::new(&mut preview_webp), ImageFormat::WebP)
            .map_err(|err| format!("Failed to encode image to WebP: {}", err))?;

        let drizzle = self.lock()?;
        let clipboards = &drizzle.schema.clipboards;
        let sort_order = sort_order_above_top(&drizzle)?;
        let now = Utc::now().to_rfc3339();

        let clipboard = drizzle
            .db
            .insert(*clipboards)
            .values([InsertClipboards::new(
                sort_order,
                params.hash,
                false,
                false,
                false,
                now.clone(),
                now,
            )
            .with_image(image_webp)
            .with_image_preview(preview_webp)
            .with_width(params.width)
            .with_height(params.height)])
            .returning(OnlyIdSelectClipboards::Select)
            .get()
            .map_err(error_to_string)?;

        Ok(clipboard.id)
    }
}
