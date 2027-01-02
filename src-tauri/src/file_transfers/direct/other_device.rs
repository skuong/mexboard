use std::sync::{Mutex, MutexGuard, PoisonError};
use std::time::Duration;

use chacha20poly1305::aead::{rand_core::RngCore, OsRng};
use sha2::{Digest, Sha256};
use tokio::time::Instant;

use crate::sync_encryption::base64url;

const MAX_SILENCE: Duration = Duration::from_secs(30);

pub struct OtherDevice {
    token_digest: [u8; 32],
    give_up_at: Mutex<Instant>,
}

impl OtherDevice {
    pub fn expect_within(max_wait: Duration) -> (Self, String) {
        let mut token = [0u8; 32];
        OsRng.fill_bytes(&mut token);
        let token = base64url::encode(&token);
        let device = Self {
            token_digest: Sha256::digest(&token).into(),
            give_up_at: Mutex::new(Instant::now() + max_wait),
        };
        (device, token)
    }

    pub fn has_token(&self, token: &str) -> bool {
        <[u8; 32]>::from(Sha256::digest(token)) == self.token_digest
    }

    pub fn extend_deadline(&self) {
        self.keep_waiting_for(MAX_SILENCE);
    }

    pub fn keep_waiting_for(&self, max_wait: Duration) {
        let mut give_up_at = self.give_up_at();
        *give_up_at = (*give_up_at).max(Instant::now() + max_wait);
    }

    pub async fn wait_until_silent(&self) {
        loop {
            let give_up_at = *self.give_up_at();
            if give_up_at <= Instant::now() {
                return;
            }
            tokio::time::sleep_until(give_up_at).await;
        }
    }

    fn give_up_at(&self) -> MutexGuard<'_, Instant> {
        self.give_up_at
            .lock()
            .unwrap_or_else(PoisonError::into_inner)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test(start_paused = true)]
    async fn a_shorter_wait_never_replaces_a_longer_one() {
        let (device, _) = OtherDevice::expect_within(Duration::from_secs(1));
        let started_at = Instant::now();
        device.extend_deadline();
        device.keep_waiting_for(Duration::from_secs(5));
        device.wait_until_silent().await;
        assert_eq!(started_at.elapsed(), MAX_SILENCE);
    }
}
