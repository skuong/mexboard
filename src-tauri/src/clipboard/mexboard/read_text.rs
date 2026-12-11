use super::with_clipboard::with_clipboard;
use super::ClipboardManager;

pub async fn read_text(manager: &ClipboardManager) -> Result<Option<String>, String> {
    match with_clipboard(manager, |clipboard| clipboard.get_text()).await {
        Ok(text) if text.is_empty() => Ok(None),
        Ok(text) => Ok(Some(text)),
        Err(arboard::Error::ContentNotAvailable) => Ok(None),
        Err(error) => Err(format!("Failed to read clipboard text: {error}")),
    }
}
