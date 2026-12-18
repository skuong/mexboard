use std::path::PathBuf;

use super::with_clipboard::with_clipboard;
use super::ClipboardManager;

/// The files on the clipboard, as a file manager's "Copy" puts them there,
/// or `None` when it holds no files.
pub async fn read_file_list(manager: &ClipboardManager) -> Result<Option<Vec<PathBuf>>, String> {
    match with_clipboard(manager, |clipboard| clipboard.get().file_list()).await {
        Ok(paths) => {
            // A uri-list may end its lines with \r\n, which arboard leaves on the path.
            let paths: Vec<PathBuf> = paths
                .into_iter()
                .map(|path| match path.to_str() {
                    Some(text) => PathBuf::from(text.trim_end_matches('\r')),
                    None => path,
                })
                .filter(|path| !path.as_os_str().is_empty())
                .collect();
            Ok((!paths.is_empty()).then_some(paths))
        }
        Err(arboard::Error::ContentNotAvailable) => Ok(None),
        Err(error) => Err(format!("Failed to read copied files: {error}")),
    }
}
