use serde::Serialize;

/// An image on the system clipboard, as raw RGBA8 pixels.
#[derive(Debug, Clone, Serialize, specta::Type)]
pub struct ClipboardImage {
    pub rgba: Vec<u8>,
    pub width: u32,
    pub height: u32,
}

impl From<image::RgbaImage> for ClipboardImage {
    fn from(image: image::RgbaImage) -> Self {
        let (width, height) = image.dimensions();
        Self {
            rgba: image.into_raw(),
            width,
            height,
        }
    }
}
