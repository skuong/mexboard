use super::with_clipboard::with_clipboard;
use super::{ClipboardImage, ClipboardManager};

pub async fn read_image(manager: &ClipboardManager) -> Result<Option<ClipboardImage>, String> {
    match with_clipboard(manager, |clipboard| clipboard.get_image()).await {
        Ok(image) => Ok(Some(ClipboardImage {
            width: to_u32(image.width)?,
            height: to_u32(image.height)?,
            rgba: image.bytes.into_owned(),
        })),
        Err(arboard::Error::ContentNotAvailable) => Ok(None),
        Err(error) => Err(format!("Failed to read clipboard image: {error}")),
    }
}

fn to_u32(size: usize) -> Result<u32, String> {
    u32::try_from(size)
        .map_err(|_| format!("Clipboard image is too large ({size} pixels wide or tall)"))
}
