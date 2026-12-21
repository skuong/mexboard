use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};

#[derive(Default)]
pub struct ChangeCounter {
    changes: AtomicU64,
    is_watching: AtomicBool,
}

impl ChangeCounter {
    pub fn record_change(&self) {
        self.changes.fetch_add(1, Ordering::SeqCst);
    }

    pub fn start_watching(&self) {
        self.is_watching.store(true, Ordering::SeqCst);
        self.record_change();
    }

    pub fn stop_watching(&self) {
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
        counter.start_watching();
        let started = counter.change_number().unwrap();
        counter.record_change();
        assert_eq!(counter.change_number(), Some(started + 1));
    }

    #[test]
    fn stopping_drops_the_number() {
        let counter = ChangeCounter::default();
        counter.start_watching();
        counter.stop_watching();
        assert_eq!(counter.change_number(), None);
    }
}
