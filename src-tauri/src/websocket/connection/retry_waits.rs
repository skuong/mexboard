use std::time::Duration;

use chacha20poly1305::aead::{rand_core::RngCore, OsRng};

use super::SyncTimings;

pub struct RetryWaits {
    timings: SyncTimings,
    failed_attempts: u32,
}

impl RetryWaits {
    pub fn new(timings: SyncTimings) -> Self {
        Self {
            timings,
            failed_attempts: 0,
        }
    }

    pub fn start_over(&mut self) {
        self.failed_attempts = 0;
    }

    pub fn is_first(&self) -> bool {
        self.failed_attempts == 0
    }

    pub fn next_wait(&mut self) -> Duration {
        let random_share = f64::from(OsRng.next_u32()) / f64::from(u32::MAX);
        let wait = wait_after(self.failed_attempts, random_share, self.timings);
        self.failed_attempts = self.failed_attempts.saturating_add(1);
        wait
    }
}

fn wait_after(failed_attempts: u32, random_share: f64, timings: SyncTimings) -> Duration {
    let doubled = timings
        .first_wait
        .saturating_mul(2_u32.saturating_pow(failed_attempts));
    let full_wait = doubled.min(timings.longest_wait);
    full_wait.mul_f64(0.5 + random_share / 2.0)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn wait(failed_attempts: u32, random_share: f64) -> Duration {
        wait_after(failed_attempts, random_share, SyncTimings::default())
    }

    #[test]
    fn each_wait_is_longer_than_the_last_until_half_a_minute() {
        let seconds: Vec<u64> = (0..8)
            .map(|attempts| wait(attempts, 1.0).as_secs())
            .collect();
        assert_eq!(seconds, [1, 2, 4, 8, 16, 30, 30, 30]);
    }

    #[test]
    fn computers_that_lost_the_server_together_come_back_at_different_times() {
        assert_eq!(wait(3, 0.0), Duration::from_secs(4));
        assert_eq!(wait(3, 0.5), Duration::from_secs(6));
        assert_eq!(wait(3, 1.0), Duration::from_secs(8));
    }

    #[test]
    fn a_week_without_a_network_does_not_overflow() {
        assert_eq!(wait(u32::MAX, 1.0), Duration::from_secs(30));
    }

    #[test]
    fn a_good_connection_makes_the_next_wait_short_again() {
        let mut waits = RetryWaits::new(SyncTimings::default());
        (0..10).for_each(|_| {
            waits.next_wait();
        });
        waits.start_over();
        assert!(waits.next_wait() <= Duration::from_secs(1));
    }
}
