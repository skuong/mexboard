//! Checks the files the user picked before anything is sealed or uploaded.

use std::path::PathBuf;

use super::chunk_compression::FileEncoding;
use super::limits::{MAX_FILES_PER_TRANSFER, MAX_FILE_SIZE};
use super::mime_type::mime_type_of;

pub struct FileToSend {
    pub path: PathBuf,
    pub name: String,
    pub size: u64,
    pub mime_type: &'static str,
    /// Chosen once the devices it goes to are known. `None` sends it as it is.
    pub encoding: Option<FileEncoding>,
}

/// Reads each file's name and size. Fails, in words the window can show,
/// when a path isn't a file or the files are too many or too large.
pub async fn files_to_send(paths: Vec<String>) -> Result<Vec<FileToSend>, String> {
    if paths.is_empty() {
        return Err("Pick at least one file to send.".into());
    }
    if paths.len() > MAX_FILES_PER_TRANSFER {
        return Err(format!(
            "You can send up to {MAX_FILES_PER_TRANSFER} files at a time."
        ));
    }
    let mut files = Vec::with_capacity(paths.len());
    for path in paths.into_iter().map(PathBuf::from) {
        let metadata = tokio::fs::metadata(&path)
            .await
            .map_err(|_| format!("Mexboard can't open {}.", path.display()))?;
        let name = path
            .file_name()
            .map(|name| name.to_string_lossy().into_owned())
            .unwrap_or_else(|| "file".into());
        if !metadata.is_file() {
            return Err(format!(
                "{name} is a folder. Only files can be sent for now."
            ));
        }
        if metadata.len() > MAX_FILE_SIZE {
            return Err(format!("{name} is over the 250 MB limit."));
        }
        files.push(FileToSend {
            mime_type: mime_type_of(&path),
            path,
            name,
            size: metadata.len(),
            encoding: None,
        });
    }
    Ok(files)
}
