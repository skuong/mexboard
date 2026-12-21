use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};

/// Counts clipboard changes reported by a watcher thread.
///
/// The count only means something while a watcher is running: when it stops,
/// `change_number` returns `None` so the monitor goes back to reading on
/// every tick instead of missing copies.
#[derive(Default)]
pub struct ChangeCounter {
    changes: AtomicU64,
    is_watching: AtomicBool,
}

impl ChangeCounter {
    pub fn record_change(&self) {
        self.changes.fetch_add(1, Ordering::SeqCst);
    }

    /// Starting counts as a change, so the monitor reads what's already there.
    pub fn mark_watching(&self) {
        self.is_watching.store(true, Ordering::SeqCst);
        self.record_change();
    }

    pub fn mark_stopped(&self) {
        self.is_watching.store(false, Ordering::SeqCst);
    }

    pub fn change_number(&self) -> Option<u64> {
        self.is_watching
            .load(Ordering::SeqCst)
            .then(|| self.changes.load(Ordering::SeqCst))
    }
}

#[cfg(test)]
mod tests {
    use super::ChangeCounter;

    #[test]
    fn has_no_number_until_watching() {
        let counter = ChangeCounter::default();
        counter.record_change();
        assert_eq!(counter.change_number(), None);
    }

    #[test]
    fn starting_and_each_change_move_the_number() {
        let counter = ChangeCounter::default();
        counter.mark_watching();
        let started = counter.change_number().unwrap();
        counter.record_change();
        assert_eq!(counter.change_number(), Some(started + 1));
    }

    #[test]
    fn stopping_drops_the_number() {
        let counter = ChangeCounter::default();
        counter.mark_watching();
        counter.mark_stopped();
        assert_eq!(counter.change_number(), None);
    }
}
