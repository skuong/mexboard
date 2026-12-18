//! How sealing and the key transfer behave with fresh random keys.

use super::key_transfer::{seal_key_for, KeyRequestSecret};
use super::pairing_code::pairing_code;
use super::sealed_clip::{open_clip, seal_clip, MAX_CLIP_BYTES};
use super::{SyncEncryptionError, SyncKey};

#[test]
fn opens_what_it_sealed_with_a_new_nonce_each_time() {
    let key = SyncKey::generate();
    let first = seal_clip(&key, "café ☕").unwrap();
    assert_eq!(open_clip(&key, &first).unwrap(), "café ☕");
    assert_ne!(seal_clip(&key, "café ☕").unwrap(), first);
}

#[test]
fn refuses_a_clip_sealed_with_another_key() {
    let sealed = seal_clip(&SyncKey::generate(), "secret").unwrap();
    assert_eq!(
        open_clip(&SyncKey::generate(), &sealed),
        Err(SyncEncryptionError::WrongKey)
    );
}

#[test]
fn refuses_a_clip_that_was_changed() {
    let key = SyncKey::generate();
    let sealed = seal_clip(&key, "secret").unwrap();
    // Change a character inside the tag, not the last one: the last character
    // carries spare bits, so changing it can make the text not decode at all.
    let position = sealed.len() - 5;
    let changed = if &sealed[position..=position] == "A" {
        "B"
    } else {
        "A"
    };
    let sealed = format!(
        "{}{}{}",
        &sealed[..position],
        changed,
        &sealed[position + 1..]
    );
    assert_eq!(
        open_clip(&key, &sealed),
        Err(SyncEncryptionError::CannotOpen)
    );
}

#[test]
fn refuses_text_that_is_not_a_sealed_clip_and_clips_that_are_too_long() {
    let key = SyncKey::generate();
    assert_eq!(
        open_clip(&key, "hello"),
        Err(SyncEncryptionError::Malformed)
    );
    let too_long = "a".repeat(MAX_CLIP_BYTES + 1);
    assert_eq!(
        seal_clip(&key, &too_long),
        Err(SyncEncryptionError::ClipTooLong)
    );
}

#[test]
fn a_new_device_opens_the_key_sealed_to_it_and_no_other_device_can() {
    let key = SyncKey::generate();
    let new_device = KeyRequestSecret::generate();
    let sealed_key = seal_key_for(&new_device.public_key(), &key).unwrap();
    assert_eq!(new_device.open_sealed_key(&sealed_key).unwrap(), key);

    let someone_else = KeyRequestSecret::generate();
    assert_eq!(
        someone_else.open_sealed_key(&sealed_key),
        Err(SyncEncryptionError::CannotOpen)
    );
}

#[test]
fn pairing_codes_have_six_digits_and_differ_between_devices() {
    let first = pairing_code(&KeyRequestSecret::generate().public_key()).unwrap();
    let second = pairing_code(&KeyRequestSecret::generate().public_key()).unwrap();
    assert_eq!(first.len(), 6);
    assert!(first.chars().all(|c| c.is_ascii_digit()));
    assert_ne!(first, second);
}
