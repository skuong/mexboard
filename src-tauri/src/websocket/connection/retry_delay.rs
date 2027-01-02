use std::time::Duration;

use chacha20poly1305::aead::{rand_core::RngCore, OsRng};

use super::SyncTimings;

pub struct RetryDelay {
    timings: SyncTimings,
    failed_attempts: u32,
}

impl RetryDelay {
    pub fn new(timings: SyncTimings) -> Self {
        Self {
            timings,
            failed_attempts: 0,
        }
    }

    pub fn reset(&mut self) {
        self.failed_attempts = 0;
    }

    pub fn next(&mut self) -> Duration {
        let delay = self
            .longest_delay_now()
            .mul_f64(random_between_half_and_one());
        self.failed_attempts = self.failed_attempts.saturating_add(1);
        delay
    }

    fn longest_delay_now(&self) -> Duration {
        let doubled_each_time = 2_u32.saturating_pow(self.failed_attempts);
        self.timings
            .first_retry_delay
            .saturating_mul(doubled_each_time)
            .min(self.timings.max_retry_delay)
    }
}

fn random_between_half_and_one() -> f64 {
    let random_fraction = f64::from(OsRng.next_u32()) / f64::from(u32::MAX);
    0.5 + random_fraction / 2.0
}

#[cfg(test)]
mod tests {
    use super::*;

    fn delay_after(failed_attempts: u32) -> RetryDelay {
        RetryDelay {
            timings: SyncTimings::default(),
            failed_attempts,
        }
    }

    #[test]
    fn the_delay_doubles_until_it_reaches_half_a_minute() {
        let longest_seconds = [0, 1, 2, 3, 4, 5, 6, u32::MAX]
            .map(|failed_attempts| delay_after(failed_attempts).longest_delay_now().as_secs());
        assert_eq!(longest_seconds, [1, 2, 4, 8, 16, 30, 30, 30]);
    }

    #[test]
    fn computers_that_lost_the_server_together_do_not_all_return_at_once() {
        let delays: Vec<Duration> = (0..20).map(|_| delay_after(3).next()).collect();
        let (shortest, longest) = (Duration::from_secs(4), Duration::from_secs(8));
        assert!(delays
            .iter()
            .all(|delay| (shortest..=longest).contains(delay)));
        assert!(delays.iter().any(|delay| *delay != delays[0]));
    }

    #[test]
    fn a_stable_connection_makes_the_next_delay_short_again() {
        let mut retry_delay = delay_after(10);
        retry_delay.reset();
        assert!(retry_delay.next() <= Duration::from_secs(1));
    }
}
