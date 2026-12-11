use crate::clipboard::{ClipboardImage, ClipboardManager};
use crate::database::{self, Database};
use image::ImageFormat;
use tauri::{AppHandle, Manager};

/// Puts a history item back on the system clipboard.
#[tauri::command]
#[specta::specta]
pub async fn write_clipboard_item_to_system_clipboard(
    id: u32,
    app_handle: AppHandle,
) -> Result<(), String> {
    let item = app_handle
        .state::<Database>()
        .get_clipboard_by_id(id)?
        .ok_or(database::Error::NotFound(id))?;
    let clipboard = app_handle.state::<ClipboardManager>();

    if let Some(text) = item.content {
        return clipboard.write_text(text).await;
    }
    let Some(webp_bytes) = item.image else {
        return Err(format!("Clipboard item {id} has neither text nor an image"));
    };
    let image = image::load_from_memory_with_format(&webp_bytes, ImageFormat::WebP)
        .map_err(|error| format!("Failed to decode clipboard item {id}: {error}"))?
        .to_rgba8();
    clipboard.write_image(ClipboardImage::from(image)).await
}
