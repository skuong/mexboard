use std::path::PathBuf;

use super::with_clipboard::with_clipboard;
use super::ClipboardManager;

pub async fn read_file_list(manager: &ClipboardManager) -> Result<Option<Vec<PathBuf>>, String> {
    match with_clipboard(manager, |clipboard| clipboard.get().file_list()).await {
        Ok(paths) => {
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
