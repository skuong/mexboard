//! What the preview pane shows about each copied file: whether it is still
//! there, and its size and date. Read from disk when the pane asks.

use serde::Serialize;
use std::path::{Path, PathBuf};

use super::copied_files::{content_to_paths, COPIED_FILES_MIME};
use crate::database::{self, Database};

/// Picture files the preview pane may show as a thumbnail.
const PICTURE_EXTENSIONS: &[&str] = &["png", "jpg", "jpeg", "gif", "webp", "bmp", "avif", "svg"];

#[derive(Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct CopiedFileDetails {
    pub path: String,
    /// False when the file was moved or deleted after it was copied.
    pub exists: bool,
    pub is_folder: bool,
    pub is_picture: bool,
    /// In bytes. `None` for folders and missing files.
    pub size: Option<f64>,
    /// When the file last changed, as RFC 3339.
    pub modified_at: Option<String>,
}

impl CopiedFileDetails {
    pub fn read(path: &Path) -> Self {
        let metadata = std::fs::metadata(path).ok();
        let is_folder = metadata.as_ref().is_some_and(|m| m.is_dir());
        Self {
            path: path.to_string_lossy().into_owned(),
            exists: metadata.is_some(),
            is_folder,
            is_picture: is_picture_file(path),
            size: metadata
                .as_ref()
                .filter(|_| !is_folder)
                .map(|m| m.len() as f64),
            modified_at: metadata
                .and_then(|m| m.modified().ok())
                .map(|time| chrono::DateTime::<chrono::Utc>::from(time).to_rfc3339()),
        }
    }
}

pub fn is_picture_file(path: &Path) -> bool {
    path.extension()
        .and_then(|extension| extension.to_str())
        .is_some_and(|extension| {
            PICTURE_EXTENSIONS.contains(&extension.to_ascii_lowercase().as_str())
        })
}

/// The paths kept in a copied-files clip, or an error for any other clip.
pub fn copied_file_paths(database: &Database, id: u32) -> Result<Vec<PathBuf>, String> {
    let item = database
        .get_clipboard_by_id(id)?
        .ok_or(database::Error::NotFound(id))?;
    match (item.mime.as_deref(), item.content) {
        (Some(COPIED_FILES_MIME), Some(content)) => Ok(content_to_paths(&content)),
        _ => Err(format!("Clipboard item {id} isn't a list of copied files")),
    }
}

/// Details of each file in copied-files clip `id`.
#[tauri::command]
#[specta::specta]
pub fn describe_copied_files(
    id: u32,
    database: tauri::State<'_, Database>,
) -> Result<Vec<CopiedFileDetails>, String> {
    let paths = copied_file_paths(&database, id)?;
    Ok(paths
        .iter()
        .map(|path| CopiedFileDetails::read(path))
        .collect())
}
