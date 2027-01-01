use super::chunk_cipher::{open_chunk, ChunkPosition};
use super::chunk_compression::{decode_chunk, DamagedChunk, FileEncoding};
use super::limits::{count_chunks, fits_chunk, FILE_CHUNK_SIZE};
use super::state::OfferedFile;

pub struct ReceivedChunk<'a> {
    pub transfer_id: &'a str,
    pub file_index: usize,
    pub chunk_index: u64,
    pub file_size: u64,
    pub offered: &'a OfferedFile,
}

pub fn open_received_chunk(chunk: ReceivedChunk, sealed: &[u8]) -> Result<Vec<u8>, DamagedChunk> {
    let expected_length =
        (chunk.file_size - chunk.chunk_index * FILE_CHUNK_SIZE).min(FILE_CHUNK_SIZE);
    if !fits_chunk(chunk.offered.encoding, sealed.len() as u64, expected_length) {
        return Err(DamagedChunk);
    }
    let position = ChunkPosition {
        transfer_id: chunk.transfer_id,
        file_index: chunk.file_index,
        chunk_index: chunk.chunk_index,
        is_last_chunk: chunk.chunk_index + 1 == count_chunks(chunk.file_size),
    };
    let opened = open_chunk(&chunk.offered.key, position, sealed).map_err(|_| DamagedChunk)?;
    match chunk.offered.encoding {
        None => Ok(opened),
        Some(FileEncoding::Zstd) => decode_chunk(&opened, expected_length as usize),
    }
}
