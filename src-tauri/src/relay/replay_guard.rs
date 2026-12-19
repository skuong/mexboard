use std::collections::HashMap;
use std::sync::Mutex;

use super::envelope::{RelayEnvelope, MAX_CLOCK_DIFFERENCE_MS};

/// Remembers the relay messages seen lately, so one the server sends again
/// is dropped. Messages older than the clock margin are dropped anyway, so
/// ids are only kept that long.
#[derive(Default)]
pub struct RelayReplayGuard {
    seen: Mutex<HashMap<String, i64>>,
}

impl RelayReplayGuard {
    /// True the first time a fresh message arrives; false for a replay.
    pub fn accept(&self, envelope: &RelayEnvelope, now: i64) -> bool {
        if !envelope.is_fresh(now) {
            return false;
        }
        let mut seen = self
            .seen
            .lock()
            .expect("the replay guard's lock is never poisoned");
        seen.retain(|_, received_at| now - *received_at <= 2 * MAX_CLOCK_DIFFERENCE_MS);
        seen.insert(envelope.id.clone(), now).is_none()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn takes_a_message_once() {
        let guard = RelayReplayGuard::default();
        let envelope = RelayEnvelope::new(json!({}), 1_000);
        assert!(guard.accept(&envelope, 1_000));
        assert!(!guard.accept(&envelope, 2_000));
    }

    #[test]
    fn drops_old_messages() {
        let guard = RelayReplayGuard::default();
        let envelope = RelayEnvelope::new(json!({}), 0);
        assert!(!guard.accept(&envelope, MAX_CLOCK_DIFFERENCE_MS + 1));
    }

    #[test]
    fn forgets_ids_once_their_messages_would_be_too_old() {
        let guard = RelayReplayGuard::default();
        guard.accept(&RelayEnvelope::new(json!({}), 0), 0);
        let later = 3 * MAX_CLOCK_DIFFERENCE_MS;
        guard.accept(&RelayEnvelope::new(json!({}), later), later);
        assert_eq!(guard.seen.lock().unwrap().len(), 1);
    }
}
