//! Compresses a file's chunks before they are sealed, since sealed bytes
//! don't shrink. Each compressed file's chunk starts with one byte that says
//! whether that chunk is compressed, so a chunk that doesn't shrink is sent
//! as it is. Must match the phone app's chunk-compression.ts.

use serde::{Deserialize, Serialize};

/// How a file's chunks are encoded, as the sealed manifest names it.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum FileEncoding {
    Zstd,
}

const UNCOMPRESSED_CHUNK: u8 = 0;
const ZSTD_CHUNK: u8 = 1;

/// zstd's default: fast on phones and computers, and close to its best size.
const ZSTD_LEVEL: i32 = 3;

#[derive(Debug, thiserror::Error)]
#[error("a compressed chunk could not be opened")]
pub struct DamagedChunk;

/// The chunk as it is sealed: a byte saying how, then the bytes.
/// `try_compressing` false sends the chunk as it is.
pub fn encode_chunk(plaintext: &[u8], try_compressing: bool) -> Vec<u8> {
    let compressed = try_compressing
        .then(|| zstd::bulk::compress(plaintext, ZSTD_LEVEL).ok())
        .flatten()
        .filter(|compressed| compressed.len() < plaintext.len());
    match compressed {
        Some(compressed) => [&[ZSTD_CHUNK], compressed.as_slice()].concat(),
        None => [&[UNCOMPRESSED_CHUNK], plaintext].concat(),
    }
}

/// The chunk's original bytes. Fails unless they come to exactly
/// `expected_length`, so a chunk can't unpack into more than it should.
pub fn decode_chunk(encoded: &[u8], expected_length: usize) -> Result<Vec<u8>, DamagedChunk> {
    let (&flag, body) = encoded.split_first().ok_or(DamagedChunk)?;
    let plaintext = match flag {
        UNCOMPRESSED_CHUNK => body.to_vec(),
        ZSTD_CHUNK => zstd::bulk::decompress(body, expected_length).map_err(|_| DamagedChunk)?,
        _ => return Err(DamagedChunk),
    };
    if plaintext.len() != expected_length {
        return Err(DamagedChunk);
    }
    Ok(plaintext)
}

#[cfg(test)]
#[path = "chunk_compression_tests.rs"]
mod tests;
