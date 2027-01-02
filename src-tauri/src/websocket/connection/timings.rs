use std::time::Duration;

#[derive(Clone, Copy)]
pub struct SyncTimings {
    pub first_wait: Duration,
    pub longest_wait: Duration,
    pub steady_after: Duration,
    pub check_every: Duration,
    pub longest_silence: Duration,
}

impl Default for SyncTimings {
    fn default() -> Self {
        Self {
            first_wait: Duration::from_secs(1),
            longest_wait: Duration::from_secs(30),
            steady_after: Duration::from_secs(20),
            check_every: Duration::from_secs(25),
            longest_silence: Duration::from_secs(10),
        }
    }
}
