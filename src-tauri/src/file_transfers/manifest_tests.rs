use super::*;

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct ManifestVector {
    sync_key: String,
    manifest: FileManifest,
    sealed: String,
}

#[derive(Deserialize)]
struct Vectors {
    manifest: ManifestVector,
}

fn vector() -> ManifestVector {
    let json = include_str!("file-transfer-test-vectors.json");
    serde_json::from_str::<Vectors>(json)
        .expect("the test vectors parse")
        .manifest
}

#[test]
fn opens_a_manifest_sealed_by_libsodium() {
    let vector = vector();
    let key = SyncKey::from_base64url(&vector.sync_key).unwrap();
    assert_eq!(open_manifest(&key, &vector.sealed), Ok(vector.manifest));
}

#[test]
fn opens_what_it_seals() {
    let key = SyncKey::generate();
    let manifest = FileManifest::new(vec![ManifestFile {
        name: "notes.txt".into(),
        size: 12,
        mime_type: "text/plain".into(),
        key: base64url::encode(&[7u8; FILE_KEY_LENGTH]),
        encoding: Some(FileEncoding::Zstd),
    }]);
    let sealed = seal_manifest(&key, &manifest);
    let opened = open_manifest(&key, &sealed).unwrap();
    assert_eq!(opened, manifest);
    assert_eq!(opened.files[0].file_key(), Ok([7u8; FILE_KEY_LENGTH]));
}

#[test]
fn a_manifest_does_not_open_as_a_clip() {
    let key = SyncKey::generate();
    let sealed = seal_manifest(&key, &FileManifest::new(vec![]));
    assert!(crate::sync_encryption::sealed_clip::open_clip(&key, &sealed).is_err());
}

#[test]
fn a_manifest_for_another_key_is_refused() {
    let sealed = seal_manifest(&SyncKey::generate(), &FileManifest::new(vec![]));
    assert_eq!(
        open_manifest(&SyncKey::generate(), &sealed),
        Err(SyncEncryptionError::WrongKey)
    );
}

#[test]
fn a_file_sent_as_it_is_names_no_encoding() {
    let file = ManifestFile {
        name: "photo.jpg".into(),
        size: 5,
        mime_type: "image/jpeg".into(),
        key: base64url::encode(&[7u8; FILE_KEY_LENGTH]),
        encoding: None,
    };
    let json = serde_json::to_value(&file).unwrap();
    assert!(json.get("encoding").is_none());
}

#[test]
fn an_unknown_encoding_is_refused() {
    let json = r#"{"name":"a","size":1,"mimeType":"text/plain","key":"AA","encoding":"lzma"}"#;
    assert!(serde_json::from_str::<ManifestFile>(json).is_err());
}
