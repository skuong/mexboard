use crate::clipboard::{ClipboardImage, ClipboardManager};
use crate::crypto;
use crate::database::{self, Database};
use image::ImageFormat;

/// What a history item puts on the clipboard.
pub enum HistoryContent {
    Text(String),
    Image(ClipboardImage),
}

impl HistoryContent {
    /// Loads item `id` from the history, decoding a stored image.
    pub fn load(database: &Database, id: u32) -> Result<Self, String> {
        let item = database
            .get_clipboard_by_id(id)?
            .ok_or(database::Error::NotFound(id))?;

        if let Some(text) = item.content {
            return Ok(Self::Text(text));
        }
        let Some(webp_bytes) = item.image else {
            return Err(format!("Clipboard item {id} has neither text nor an image"));
        };
        let image = image::load_from_memory_with_format(&webp_bytes, ImageFormat::WebP)
            .map_err(|error| format!("Failed to decode clipboard item {id}: {error}"))?
            .to_rgba8();
        Ok(Self::Image(ClipboardImage::from(image)))
    }

    /// The same hash the clipboard monitor computes when it reads this
    /// content back.
    pub fn hash(&self) -> [u8; 32] {
        let bytes = match self {
            Self::Text(text) => text.as_bytes(),
            Self::Image(image) => &image.rgba,
        };
        *crypto::hash_bytes::hash(bytes).as_bytes()
    }

    pub async fn write_to(self, clipboard: &ClipboardManager) -> Result<(), String> {
        match self {
            Self::Text(text) => clipboard.write_text(text).await,
            Self::Image(image) => clipboard.write_image(image).await,
        }
    }
}
