use std::future::pending;

use tokio::time::{sleep_until, Instant};

use super::SyncTimings;

pub struct ServerCheck {
    timings: SyncTimings,
    next_check_at: Instant,
    answer_deadline: Option<Instant>,
}

impl ServerCheck {
    pub fn new(timings: SyncTimings) -> Self {
        Self {
            timings,
            next_check_at: Instant::now() + timings.time_between_server_checks,
            answer_deadline: None,
        }
    }

    pub async fn wait_for_next_check(&self) {
        sleep_until(self.next_check_at).await;
    }

    pub async fn wait_until_answer_is_overdue(&self) {
        match self.answer_deadline {
            Some(deadline) => sleep_until(deadline).await,
            None => pending().await,
        }
    }

    pub fn expect_an_answer(&mut self) {
        let now = Instant::now();
        self.next_check_at = now + self.timings.time_between_server_checks;
        if self.answer_deadline.is_none() {
            self.answer_deadline = Some(now + self.timings.max_wait_for_answer);
        }
    }

    pub fn server_answered(&mut self) {
        self.answer_deadline = None;
    }
}
