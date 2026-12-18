//! Limits on sending files. They mirror the server's file-transfer-limits.ts
//! in skuong/mexboard.com and the phone app's file-transfer-limits.ts.

/// How much of a file goes in one sealed chunk, before sealing.
pub const FILE_CHUNK_SIZE: u64 = 4 * 1024 * 1024;

/// Each sealed chunk adds a 24-byte nonce and a 16-byte tag.
pub const SEALED_CHUNK_OVERHEAD: u64 = 24 + 16;

/// The largest file that can be sent: 250 MB.
pub const MAX_FILE_SIZE: u64 = 250 * 1000 * 1000;

pub const MAX_FILES_PER_TRANSFER: usize = 20;

/// Files this size or smaller are downloaded as soon as they are offered,
/// when the user leaves that setting on.
pub const AUTO_DOWNLOAD_MAX_SIZE: u64 = 25 * 1000 * 1000;

/// How many chunks a file of this size is sealed in. An empty file still has one.
pub fn count_chunks(size: u64) -> u64 {
    size.div_ceil(FILE_CHUNK_SIZE).max(1)
}

/// The total size of a file's sealed chunks.
pub fn sealed_size_of(size: u64) -> u64 {
    size + count_chunks(size) * SEALED_CHUNK_OVERHEAD
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn an_empty_file_has_one_chunk() {
        assert_eq!(count_chunks(0), 1);
        assert_eq!(sealed_size_of(0), SEALED_CHUNK_OVERHEAD);
    }

    #[test]
    fn a_file_just_over_a_chunk_has_two() {
        assert_eq!(count_chunks(FILE_CHUNK_SIZE), 1);
        assert_eq!(count_chunks(FILE_CHUNK_SIZE + 1), 2);
        assert_eq!(
            sealed_size_of(FILE_CHUNK_SIZE + 1),
            FILE_CHUNK_SIZE + 1 + 2 * SEALED_CHUNK_OVERHEAD
        );
    }
}
