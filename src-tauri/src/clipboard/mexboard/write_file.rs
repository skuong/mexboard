use super::with_clipboard::with_clipboard;
use super::ClipboardManager;
use std::path::PathBuf;

pub async fn write_files(manager: &ClipboardManager, paths: &[PathBuf]) -> Result<(), String> {
    with_clipboard(manager, |clipboard| clipboard.set().file_list(paths))
        .await
        .map_err(|error| format!("Failed to put the file on the clipboard: {error}"))
}
