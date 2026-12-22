//! Files copied in a file manager. They are kept in the history as a list of
//! paths, one per line, marked with the clipboard's own type for file lists.

use std::path::PathBuf;

use crate::crypto;

/// The `mime` of a history item that holds copied files.
pub const COPIED_FILES_MIME: &str = "text/uri-list";

/// The text kept in the history: one path per line.
pub fn paths_to_content(paths: &[PathBuf]) -> String {
    paths
        .iter()
        .map(|path| path.to_string_lossy())
        .collect::<Vec<_>>()
        .join("\n")
}

pub fn content_to_paths(content: &str) -> Vec<PathBuf> {
    content
        .lines()
        .filter(|line| !line.is_empty())
        .map(PathBuf::from)
        .collect()
}

/// Whether to keep copied files in the history. A GIF that Mexboard put on
/// the clipboard to paste it is left out.
pub fn should_record(paths: &[PathBuf]) -> bool {
    let media_folder = crate::media::downloads::media_download_folder();
    !paths.iter().all(|path| path.starts_with(&media_folder))
}

/// Different from the hash of the same paths copied as text, so copying a
/// path as text doesn't move a copied file to the top, or the other way round.
pub fn copied_files_hash(paths: &[PathBuf]) -> blake3::Hash {
    crypto::hash_bytes::hash(format!("{COPIED_FILES_MIME}\n{}", paths_to_content(paths)).as_bytes())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn keeps_paths_with_spaces_through_the_history() {
        let paths = vec![
            PathBuf::from("/home/me/Trip photo.jpg"),
            PathBuf::from("/home/me/notes.md"),
        ];
        assert_eq!(content_to_paths(&paths_to_content(&paths)), paths);
    }

    #[test]
    fn copied_files_and_copied_text_hash_differently() {
        let paths = vec![PathBuf::from("/home/me/notes.md")];
        let as_text = crypto::hash_bytes::hash(paths_to_content(&paths).as_bytes());
        assert_ne!(copied_files_hash(&paths), as_text);
    }
}
