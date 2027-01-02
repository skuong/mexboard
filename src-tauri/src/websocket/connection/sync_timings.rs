use std::time::Duration;

#[derive(Clone, Copy)]
pub struct SyncTimings {
    pub first_retry_delay: Duration,
    pub max_retry_delay: Duration,
    pub stable_connection_time: Duration,
    pub time_between_server_checks: Duration,
    pub max_wait_for_answer: Duration,
}

impl Default for SyncTimings {
    fn default() -> Self {
        Self {
            first_retry_delay: Duration::from_secs(1),
            max_retry_delay: Duration::from_secs(30),
            stable_connection_time: Duration::from_secs(20),
            time_between_server_checks: Duration::from_secs(25),
            max_wait_for_answer: Duration::from_secs(10),
        }
    }
}
