use super::with_clipboard::with_clipboard;
use super::ClipboardManager;
use std::path::PathBuf;

/// Puts a file on the clipboard, as a file manager's "Copy" would, so pasting
/// inserts the file itself (e.g. a GIF into a chat) rather than its path.
pub async fn write_file(manager: &ClipboardManager, path: PathBuf) -> Result<(), String> {
    with_clipboard(manager, |clipboard| {
        clipboard.set().file_list(std::slice::from_ref(&path))
    })
    .await
    .map_err(|error| format!("Failed to put the file on the clipboard: {error}"))
}
