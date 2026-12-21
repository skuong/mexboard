use super::*;
use crate::file_transfers::compression_policy::{choose_encoding, ChunkEncoder};
use chacha20poly1305::aead::{rand_core::RngCore, OsRng};
use std::path::Path;

#[derive(Deserialize)]
struct ChunkVector {
    encoded: String,
    plaintext: String,
}

#[derive(Deserialize)]
struct Vectors {
    chunks: Vec<ChunkVector>,
}

fn hex(text: &str) -> Vec<u8> {
    (0..text.len())
        .step_by(2)
        .map(|at| u8::from_str_radix(&text[at..at + 2], 16).unwrap())
        .collect()
}

fn random_bytes() -> Vec<u8> {
    let mut bytes = vec![0u8; 4096];
    OsRng.fill_bytes(&mut bytes);
    bytes
}

fn text_chunk() -> Vec<u8> {
    "Mexboard sends this note compressed. "
        .repeat(4000)
        .into_bytes()
}

#[test]
fn opens_chunks_compressed_by_another_zstd() {
    let json = include_str!("compressed-chunk-test-vectors.json");
    let vectors: Vectors = serde_json::from_str(json).unwrap();
    for vector in vectors.chunks {
        let plaintext = hex(&vector.plaintext);
        assert_eq!(
            decode_chunk(&hex(&vector.encoded), plaintext.len()).unwrap(),
            plaintext
        );
    }
}

#[test]
fn compresses_what_shrinks_and_opens_it() {
    let plaintext = text_chunk();
    let encoded = encode_chunk(&plaintext, true);
    assert_eq!(encoded[0], ZSTD_CHUNK);
    assert!(encoded.len() < plaintext.len() / 10);
    assert_eq!(decode_chunk(&encoded, plaintext.len()).unwrap(), plaintext);
}

#[test]
fn sends_what_doesnt_shrink_as_it_is() {
    let random = random_bytes();
    let encoded = encode_chunk(&random, true);
    assert_eq!(encoded, [&[UNCOMPRESSED_CHUNK], random.as_slice()].concat());
    assert_eq!(decode_chunk(&encoded, random.len()).unwrap(), random);
}

#[test]
fn refuses_a_chunk_that_unpacks_to_another_length() {
    let plaintext = text_chunk();
    let encoded = encode_chunk(&plaintext, true);
    assert!(decode_chunk(&encoded, plaintext.len() - 1).is_err());
    assert!(decode_chunk(&encoded, plaintext.len() + 1).is_err());
    assert!(decode_chunk(&[UNCOMPRESSED_CHUNK, 1, 2], 3).is_err());
    assert!(decode_chunk(&[9, 1, 2], 2).is_err());
    assert!(decode_chunk(&[], 0).is_err());
}

#[test]
fn skips_small_and_already_compressed_files() {
    let big = 1024 * 1024;
    assert_eq!(
        choose_encoding(Path::new("log.txt"), big),
        Some(FileEncoding::Zstd)
    );
    assert_eq!(
        choose_encoding(Path::new("notes"), big),
        Some(FileEncoding::Zstd)
    );
    assert_eq!(choose_encoding(Path::new("log.txt"), 1000), None);
    assert_eq!(choose_encoding(Path::new("Trip.JPG"), big), None);
    assert_eq!(choose_encoding(Path::new("backup.zip"), big), None);
}

#[test]
fn stops_compressing_when_the_first_chunk_doesnt_shrink() {
    let random = random_bytes();
    let mut encoder = ChunkEncoder::new(Some(FileEncoding::Zstd));
    encoder.encode(random);
    let after = encoder.encode(text_chunk());
    assert_eq!(after[0], UNCOMPRESSED_CHUNK);
}

#[test]
fn a_file_sent_as_it_is_is_left_alone() {
    let mut encoder = ChunkEncoder::new(None);
    assert_eq!(encoder.encode(text_chunk()), text_chunk());
}
