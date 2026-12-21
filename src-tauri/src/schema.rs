use drizzle::sqlite::prelude::*;

#[SQLiteTable(name = "clipboards")]
pub struct Clipboards {
    #[column(primary, autoincrement)]
    pub id: u32,

    #[column(unique)]
    pub sort_order: String,

    pub content: Option<String>,

    pub width: Option<u32>,
    pub height: Option<u32>,

    #[column(unique)]
    pub hash: Vec<u8>,
    pub mime: Option<String>,

    pub source_app: Option<String>,

    pub is_favorite: bool,
    pub note: Option<String>,

    pub detected_date: Option<String>,

    pub is_color: bool,

    pub kv: Option<String>,

    pub is_secret: bool,

    pub created_at: String,
    pub updated_at: String,
}

/// The image of each image item, kept out of `clipboards` so that listing or
/// searching the history never has to step over image data.
#[SQLiteTable(name = "clipboard_images")]
pub struct ClipboardImages {
    #[column(primary)]
    pub clipboard_id: u32,

    /// The full image, as WebP.
    pub image: Vec<u8>,
    /// A small WebP shown in the history list. Missing for images saved by
    /// versions that didn't make previews.
    pub image_preview: Option<Vec<u8>>,
}

#[derive(SQLiteSchema)]
pub struct Schema {
    pub clipboards: Clipboards,
    pub clipboard_images: ClipboardImages,
}
