use crate::clipboard::copied_files::{content_to_paths, copied_files_hash, COPIED_FILES_MIME};
use crate::clipboard::{ClipboardImage, ClipboardManager};
use crate::crypto;
use crate::database::{self, Database};
use image::ImageFormat;
use std::path::PathBuf;

/// What a history item puts on the clipboard.
pub enum HistoryContent {
    Text(String),
    Image(ClipboardImage),
    /// Files copied in a file manager, put back as files.
    Files(Vec<PathBuf>),
}

impl HistoryContent {
    /// Loads item `id` from the history, decoding a stored image.
    pub fn load(database: &Database, id: u32) -> Result<Self, String> {
        let item = database
            .get_clipboard_by_id(id)?
            .ok_or(database::Error::NotFound(id))?;

        if let Some(text) = item.content {
            if item.mime.as_deref() == Some(COPIED_FILES_MIME) {
                return Ok(Self::Files(content_to_paths(&text)));
            }
            return Ok(Self::Text(text));
        }
        let Some(webp_bytes) = database.get_image_by_id(id)? else {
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
        let hash = match self {
            Self::Text(text) => crypto::hash_bytes::hash(text.as_bytes()),
            Self::Image(image) => crypto::hash_bytes::hash(&image.rgba),
            Self::Files(paths) => copied_files_hash(paths),
        };
        *hash.as_bytes()
    }

    pub async fn write_to(self, clipboard: &ClipboardManager) -> Result<(), String> {
        match self {
            Self::Text(text) => clipboard.write_text(text).await,
            Self::Image(image) => clipboard.write_image(image).await,
            Self::Files(paths) => clipboard.write_files(&paths).await,
        }
    }
}
