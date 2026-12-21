use std::path::{Path, PathBuf};

/// Where a file is written while it downloads. Hidden, and renamed once whole.
pub fn partial_path_for(folder: &Path, transfer_id: &str, file_index: usize) -> PathBuf {
    folder.join(format!(".mexboard-{transfer_id}-{file_index}.part"))
}
