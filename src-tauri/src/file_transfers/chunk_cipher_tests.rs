use super::*;
use serde::Deserialize;

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct Vectors {
    chunks: Vec<ChunkVector>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct ChunkVector {
    file_key: String,
    nonce: String,
    position: VectorPosition,
    plaintext: String,
    sealed: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct VectorPosition {
    transfer_id: String,
    file_index: usize,
    chunk_index: u64,
    is_last_chunk: bool,
}

fn from_hex(text: &str) -> Vec<u8> {
    (0..text.len())
        .step_by(2)
        .map(|at| u8::from_str_radix(&text[at..at + 2], 16).expect("test vectors are hex"))
        .collect()
}

fn vectors() -> Vec<ChunkVector> {
    let json = include_str!("file-transfer-test-vectors.json");
    serde_json::from_str::<Vectors>(json)
        .expect("the test vectors parse")
        .chunks
}

fn position(vector: &VectorPosition) -> ChunkPosition<'_> {
    ChunkPosition {
        transfer_id: &vector.transfer_id,
        file_index: vector.file_index,
        chunk_index: vector.chunk_index,
        is_last_chunk: vector.is_last_chunk,
    }
}

#[test]
fn seals_chunks_as_libsodium_does() {
    for vector in vectors() {
        let key: FileKey = from_hex(&vector.file_key).try_into().unwrap();
        let nonce: [u8; NONCE_LENGTH] = from_hex(&vector.nonce).try_into().unwrap();
        let sealed = seal_chunk_with_nonce(
            &key,
            position(&vector.position),
            &from_hex(&vector.plaintext),
            nonce,
        );
        assert_eq!(sealed, from_hex(&vector.sealed));
    }
}

#[test]
fn opens_chunks_sealed_by_libsodium() {
    for vector in vectors() {
        let key: FileKey = from_hex(&vector.file_key).try_into().unwrap();
        let opened = open_chunk(&key, position(&vector.position), &from_hex(&vector.sealed));
        assert_eq!(opened, Ok(from_hex(&vector.plaintext)));
    }
}

#[test]
fn a_chunk_moved_to_another_place_does_not_open() {
    let key = generate_file_key();
    let first = ChunkPosition {
        transfer_id: "transfer",
        file_index: 0,
        chunk_index: 0,
        is_last_chunk: false,
    };
    let sealed = seal_chunk(&key, first, b"hello");
    let as_last = ChunkPosition {
        is_last_chunk: true,
        ..first
    };
    let as_second = ChunkPosition {
        chunk_index: 1,
        ..first
    };
    assert_eq!(open_chunk(&key, first, &sealed), Ok(b"hello".to_vec()));
    assert_eq!(
        open_chunk(&key, as_last, &sealed),
        Err(SyncEncryptionError::CannotOpen)
    );
    assert_eq!(
        open_chunk(&key, as_second, &sealed),
        Err(SyncEncryptionError::CannotOpen)
    );
}

#[test]
fn a_short_chunk_is_malformed() {
    let key = generate_file_key();
    let place = ChunkPosition {
        transfer_id: "transfer",
        file_index: 0,
        chunk_index: 0,
        is_last_chunk: true,
    };
    assert_eq!(
        open_chunk(&key, place, &[0u8; 39]),
        Err(SyncEncryptionError::Malformed)
    );
}
