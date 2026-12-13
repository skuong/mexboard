//! Fixed inputs and outputs shared with the phone app's tests, so both apps
//! seal and open exactly the same way. The expected values live in
//! test-vectors.json; the phone app keeps a copy of that file.

use serde::Deserialize;

use super::key_transfer::{seal_key_deterministically, KeyRequestSecret};
use super::pairing_code::pairing_code;
use super::sealed_clip::{open_clip, seal_clip_with_nonce};
use super::SyncKey;

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct TestVectors {
    sync_key: String,
    key_id: String,
    clip_text: String,
    clip_nonce_hex: String,
    sealed_clip: String,
    request_seed_hex: String,
    public_key: String,
    pairing_code: String,
    encapsulation_randomness_hex: String,
    transfer_nonce_hex: String,
    sealed_key: String,
}

fn vectors() -> TestVectors {
    serde_json::from_str(include_str!("test-vectors.json")).expect("valid test vectors")
}

fn hex_bytes<const N: usize>(hex: &str) -> [u8; N] {
    let bytes: Vec<u8> = (0..hex.len())
        .step_by(2)
        .map(|i| u8::from_str_radix(&hex[i..i + 2], 16).expect("hex digits"))
        .collect();
    bytes.try_into().expect("expected length")
}

#[test]
fn sync_key_id_and_sealed_clip_match_the_shared_vectors() {
    let vectors = vectors();
    let key = SyncKey::from_base64url(&vectors.sync_key).unwrap();
    assert_eq!(key.key_id(), vectors.key_id);

    let nonce = hex_bytes::<24>(&vectors.clip_nonce_hex);
    let sealed = seal_clip_with_nonce(&key, &vectors.clip_text, nonce).unwrap();
    assert_eq!(sealed, vectors.sealed_clip);
    assert_eq!(
        open_clip(&key, &vectors.sealed_clip).unwrap(),
        vectors.clip_text
    );
}

#[test]
fn key_transfer_matches_the_shared_vectors() {
    let vectors = vectors();
    let secret = KeyRequestSecret::from_seed(hex_bytes(&vectors.request_seed_hex));
    assert_eq!(secret.public_key(), vectors.public_key);
    assert_eq!(
        pairing_code(&vectors.public_key).unwrap(),
        vectors.pairing_code
    );

    let key = SyncKey::from_base64url(&vectors.sync_key).unwrap();
    let randomness = hex_bytes::<64>(&vectors.encapsulation_randomness_hex);
    let nonce = hex_bytes::<24>(&vectors.transfer_nonce_hex);
    let sealed_key =
        seal_key_deterministically(&vectors.public_key, &key, &randomness, nonce).unwrap();
    assert_eq!(sealed_key, vectors.sealed_key);
    assert_eq!(secret.open_sealed_key(&vectors.sealed_key).unwrap(), key);
}
