use chacha20poly1305::aead::{rand_core::RngCore, OsRng};

/// A random version 4 UUID, which the server takes as a transfer's id.
pub fn new_transfer_id() -> String {
    let mut bytes = [0u8; 16];
    OsRng.fill_bytes(&mut bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    let hex: String = bytes.iter().map(|byte| format!("{byte:02x}")).collect();
    format!(
        "{}-{}-{}-{}-{}",
        &hex[0..8],
        &hex[8..12],
        &hex[12..16],
        &hex[16..20],
        &hex[20..32]
    )
}

/// Whether an id from the server has the shape of one, so it can go in a
/// request path and a file name as it is.
pub fn is_transfer_id(id: &str) -> bool {
    id.len() == 36
        && id.chars().enumerate().all(|(at, character)| match at {
            8 | 13 | 18 | 23 => character == '-',
            _ => character.is_ascii_hexdigit(),
        })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn looks_like_a_version_4_uuid() {
        let id = new_transfer_id();
        let groups: Vec<&str> = id.split('-').collect();
        assert_eq!(
            groups.iter().map(|group| group.len()).collect::<Vec<_>>(),
            [8, 4, 4, 4, 12]
        );
        assert!(groups[2].starts_with('4'));
        assert!(matches!(groups[3].chars().next(), Some('8'..='b')));
        assert_ne!(id, new_transfer_id());
        assert!(is_transfer_id(&id));
    }

    #[test]
    fn refuses_an_id_that_could_change_a_path() {
        assert!(!is_transfer_id("../../api/devices"));
        assert!(!is_transfer_id("3f2b8c1e-5d4a-4e6b-9c7d-1a2b3c4d5e6/"));
    }
}
