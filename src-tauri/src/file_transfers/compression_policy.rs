//! Which files are worth compressing before they are sent. Must match the
//! phone app's compression-policy.ts.

use std::path::Path;

use super::chunk_compression::{encode_chunk, FileEncoding};

/// Below this, compressing saves too little to notice.
pub const MIN_COMPRESSED_FILE_SIZE: u64 = 64 * 1024;

/// If a file's first chunk shrinks by less than this, the rest is sent as it
/// is: the file is most likely compressed already.
const MIN_FIRST_CHUNK_SAVING: f64 = 0.05;

/// Photos, video, audio, archives and office files are compressed already.
const ALREADY_COMPRESSED_EXTENSIONS: &[&str] = &[
    "jpg", "jpeg", "png", "gif", "webp", "heic", "heif", "avif", "mp4", "mov", "m4v", "webm",
    "mkv", "avi", "mp3", "m4a", "aac", "ogg", "opus", "flac", "zip", "gz", "tgz", "bz2", "xz",
    "7z", "rar", "zst", "br", "docx", "xlsx", "pptx", "odt", "ods", "odp", "epub", "apk", "jar",
    "dmg",
];

/// How a file should be encoded when every device it goes to can open
/// compressed files.
pub fn choose_encoding(path: &Path, size: u64) -> Option<FileEncoding> {
    let extension = path
        .extension()
        .and_then(|extension| extension.to_str())
        .map(str::to_ascii_lowercase);
    let is_already_compressed = extension
        .is_some_and(|extension| ALREADY_COMPRESSED_EXTENSIONS.contains(&extension.as_str()));
    (size >= MIN_COMPRESSED_FILE_SIZE && !is_already_compressed).then_some(FileEncoding::Zstd)
}

/// Encodes one file's chunks in order. The first chunk decides whether the
/// rest are worth trying to compress.
pub struct ChunkEncoder {
    encoding: Option<FileEncoding>,
    keeps_compressing: bool,
    has_encoded_a_chunk: bool,
}

impl ChunkEncoder {
    pub fn new(encoding: Option<FileEncoding>) -> Self {
        Self {
            encoding,
            keeps_compressing: true,
            has_encoded_a_chunk: false,
        }
    }

    pub fn encode(&mut self, plaintext: Vec<u8>) -> Vec<u8> {
        if self.encoding.is_none() {
            return plaintext;
        }
        let encoded = encode_chunk(&plaintext, self.keeps_compressing);
        if !self.has_encoded_a_chunk {
            self.has_encoded_a_chunk = true;
            let saving = 1.0 - encoded.len() as f64 / plaintext.len().max(1) as f64;
            self.keeps_compressing = saving >= MIN_FIRST_CHUNK_SAVING;
        }
        encoded
    }
}
