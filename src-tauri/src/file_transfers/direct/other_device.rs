use std::sync::{Mutex, MutexGuard, PoisonError};
use std::time::Duration;

use chacha20poly1305::aead::{rand_core::RngCore, OsRng};
use sha2::{Digest, Sha256};
use tokio::time::Instant;

use crate::sync_encryption::base64url;

const MAX_SILENCE: Duration = Duration::from_secs(30);

/// The one device a transfer is with. It shows a token in each request, and the
/// transfer ends when it stays silent.
pub struct OtherDevice {
    token_digest: [u8; 32],
    give_up_at: Mutex<Instant>,
}

impl OtherDevice {
    /// Also returns the token to give to the device.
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

    /// Compares digests, so the time it takes says nothing about the token.
    pub fn has_token(&self, token: &str) -> bool {
        <[u8; 32]>::from(Sha256::digest(token)) == self.token_digest
    }

    pub fn extend_deadline(&self) {
        *self.give_up_at() = Instant::now() + MAX_SILENCE;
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
