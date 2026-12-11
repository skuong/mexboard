use super::with_clipboard::with_clipboard;
use super::{ClipboardImage, ClipboardManager};
use std::borrow::Cow;

pub async fn write_image(manager: &ClipboardManager, image: ClipboardImage) -> Result<(), String> {
    with_clipboard(manager, |clipboard| {
        clipboard.set_image(arboard::ImageData {
            width: image.width as usize,
            height: image.height as usize,
            // Borrowed, so a retry doesn't copy the pixels again.
            bytes: Cow::Borrowed(&image.rgba),
        })
    })
    .await
    .map_err(|error| format!("Failed to write clipboard image: {error}"))
}
