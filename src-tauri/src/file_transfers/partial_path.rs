use std::path::{Path, PathBuf};

pub fn partial_path_for(folder: &Path, transfer_id: &str, file_index: usize) -> PathBuf {
    folder.join(format!(".mexboard-{transfer_id}-{file_index}.part"))
}
