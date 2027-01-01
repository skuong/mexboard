use std::path::PathBuf;

use super::with_clipboard::with_clipboard;
use super::ClipboardManager;

pub async fn read_file_list(manager: &ClipboardManager) -> Result<Option<Vec<PathBuf>>, String> {
    match with_clipboard(manager, |clipboard| clipboard.get().file_list()).await {
        Ok(paths) => {
            let paths: Vec<PathBuf> = paths
                .into_iter()
                .map(without_line_end_of_a_uri_list)
                .filter(|path| !path.as_os_str().is_empty())
                .collect();
            Ok((!paths.is_empty()).then_some(paths))
        }
        Err(arboard::Error::ContentNotAvailable) => Ok(None),
        Err(error) => Err(format!("Failed to read copied files: {error}")),
    }
}

fn without_line_end_of_a_uri_list(path: PathBuf) -> PathBuf {
    match path.to_str() {
        Some(text) => PathBuf::from(text.trim_end_matches('\r')),
        None => path,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_path_from_a_uri_list_loses_its_line_end() {
        let path = without_line_end_of_a_uri_list(PathBuf::from("/home/ana/photo.jpg\r"));
        assert_eq!(path, PathBuf::from("/home/ana/photo.jpg"));
    }
}
