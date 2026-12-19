use chacha20poly1305::aead::{rand_core::RngCore, OsRng};
use serde::{Deserialize, Serialize};
use serde_json::Value;

use crate::sync_encryption::sealed_text::{open_text, seal_text};
use crate::sync_encryption::{base64url, SyncEncryptionError, SyncKey};

const PURPOSE: &str = "relay";
const ENVELOPE_VERSION: u8 = 1;
/// How far a message's send time may be from now, either way, in
/// milliseconds. Older ones are replays; the margin allows for clocks that
/// differ a little between devices.
pub const MAX_CLOCK_DIFFERENCE_MS: i64 = 60_000;

/// What a relay message holds once opened. The id and send time let the
/// receiver drop a message the server sends again.
#[derive(Debug, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RelayEnvelope {
    pub v: u8,
    pub id: String,
    /// Milliseconds since the epoch, on the sender's clock.
    pub sent_at: i64,
    pub body: Value,
}

impl RelayEnvelope {
    pub fn new(body: Value, sent_at: i64) -> Self {
        let mut id = [0u8; 16];
        OsRng.fill_bytes(&mut id);
        Self {
            v: ENVELOPE_VERSION,
            id: base64url::encode(&id),
            sent_at,
            body,
        }
    }

    pub fn is_fresh(&self, now: i64) -> bool {
        (now - self.sent_at).abs() <= MAX_CLOCK_DIFFERENCE_MS
    }
}

pub fn seal_envelope(key: &SyncKey, envelope: &RelayEnvelope) -> String {
    let json = serde_json::to_string(envelope).expect("an envelope always serializes");
    seal_text(key, PURPOSE, &json)
}

pub fn open_envelope(key: &SyncKey, sealed: &str) -> Result<RelayEnvelope, SyncEncryptionError> {
    let json = open_text(key, PURPOSE, sealed)?;
    let envelope: RelayEnvelope =
        serde_json::from_str(&json).map_err(|_| SyncEncryptionError::Malformed)?;
    if envelope.v != ENVELOPE_VERSION {
        return Err(SyncEncryptionError::Malformed);
    }
    Ok(envelope)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::sync_encryption::sealed_clip::{open_clip, seal_clip};
    use serde_json::json;

    #[test]
    fn opens_what_it_sealed() {
        let key = SyncKey::generate();
        let envelope = RelayEnvelope::new(json!({ "kind": "hello" }), 1_000);
        let opened = open_envelope(&key, &seal_envelope(&key, &envelope)).unwrap();
        assert_eq!(opened, envelope);
    }

    #[test]
    fn a_relay_message_and_a_clip_cannot_pass_for_each_other() {
        let key = SyncKey::generate();
        let relay = seal_envelope(&key, &RelayEnvelope::new(json!({}), 0));
        assert!(open_clip(&key, &relay).is_err());
        let clip = seal_clip(&key, r#"{"v":1,"id":"a","sentAt":0,"body":{}}"#).unwrap();
        assert!(open_envelope(&key, &clip).is_err());
    }

    #[test]
    fn old_messages_are_not_fresh() {
        let envelope = RelayEnvelope::new(json!({}), 100_000);
        assert!(envelope.is_fresh(100_000 + MAX_CLOCK_DIFFERENCE_MS));
        assert!(!envelope.is_fresh(100_001 + MAX_CLOCK_DIFFERENCE_MS));
        assert!(!envelope.is_fresh(99_999 - MAX_CLOCK_DIFFERENCE_MS));
    }
}
