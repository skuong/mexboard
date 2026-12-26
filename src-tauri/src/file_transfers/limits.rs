//! Limits on sending files. They mirror the server's file-transfer-limits.ts
//! in skuong/mexboard.com and the phone app's file-transfer-limits.ts.

use super::chunk_compression::FileEncoding;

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

pub fn fits_limits(file_sizes: impl ExactSizeIterator<Item = u64>) -> bool {
    file_sizes.len() <= MAX_FILES_PER_TRANSFER && file_sizes.max() <= Some(MAX_FILE_SIZE)
}

/// How many chunks a file of this size is sealed in. An empty file still has one.
pub fn count_chunks(size: u64) -> u64 {
    size.div_ceil(FILE_CHUNK_SIZE).max(1)
}

/// A compressed file's chunks each start with a byte saying how the chunk is
/// encoded (see chunk_compression.rs).
pub const CHUNK_ENCODING_LENGTH: u64 = 1;

/// The total size of a file's sealed chunks when it is sent as it is.
pub fn sealed_size_of(size: u64) -> u64 {
    size + count_chunks(size) * SEALED_CHUNK_OVERHEAD
}

/// The most a file's sealed chunks can add up to. A compressed file's chunk
/// that doesn't shrink is sent as it is, plus its encoding byte.
pub fn largest_sealed_size_of(size: u64, encoding: Option<FileEncoding>) -> u64 {
    match encoding {
        None => sealed_size_of(size),
        Some(FileEncoding::Zstd) => {
            sealed_size_of(size) + count_chunks(size) * CHUNK_ENCODING_LENGTH
        }
    }
}

/// Whether a sealed chunk has a size its file's chunk can have:
/// exactly the chunk sealed, or for a compressed file, no more than the
/// chunk sealed with its encoding byte.
pub fn fits_chunk(
    encoding: Option<FileEncoding>,
    sealed_length: u64,
    expected_length: u64,
) -> bool {
    let sealed_as_it_is = expected_length + SEALED_CHUNK_OVERHEAD;
    match encoding {
        None => sealed_length == sealed_as_it_is,
        Some(FileEncoding::Zstd) => {
            sealed_length > SEALED_CHUNK_OVERHEAD
                && sealed_length <= sealed_as_it_is + CHUNK_ENCODING_LENGTH
        }
    }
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

    #[test]
    fn a_transfer_has_a_few_files_of_a_limited_size() {
        assert!(fits_limits([0, MAX_FILE_SIZE].into_iter()));
        assert!(!fits_limits([MAX_FILE_SIZE + 1].into_iter()));
        assert!(!fits_limits([1; MAX_FILES_PER_TRANSFER + 1].into_iter()));
    }

    #[test]
    fn a_compressed_file_can_take_a_byte_more_per_chunk() {
        assert_eq!(
            largest_sealed_size_of(FILE_CHUNK_SIZE + 1, Some(FileEncoding::Zstd)),
            sealed_size_of(FILE_CHUNK_SIZE + 1) + 2
        );
    }

    #[test]
    fn a_compressed_chunk_may_be_smaller_or_a_byte_larger() {
        let zstd = Some(FileEncoding::Zstd);
        assert!(fits_chunk(None, 100 + SEALED_CHUNK_OVERHEAD, 100));
        assert!(!fits_chunk(None, 99 + SEALED_CHUNK_OVERHEAD, 100));
        assert!(fits_chunk(zstd, 10 + SEALED_CHUNK_OVERHEAD, 100));
        assert!(fits_chunk(zstd, 101 + SEALED_CHUNK_OVERHEAD, 100));
        assert!(!fits_chunk(zstd, 102 + SEALED_CHUNK_OVERHEAD, 100));
        assert!(!fits_chunk(zstd, SEALED_CHUNK_OVERHEAD, 100));
    }
}
