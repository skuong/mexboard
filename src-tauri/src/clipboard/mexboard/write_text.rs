use super::with_clipboard::with_clipboard;
use super::ClipboardManager;

pub async fn write_text(manager: &ClipboardManager, text: String) -> Result<(), String> {
    with_clipboard(manager, |clipboard| clipboard.set_text(text.as_str()))
        .await
        .map_err(|error| format!("Failed to write clipboard text: {error}"))
}
