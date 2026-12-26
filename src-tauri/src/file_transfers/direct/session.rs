use std::path::PathBuf;
use std::sync::{Mutex, MutexGuard, PoisonError};
use std::time::Duration;

use chacha20poly1305::aead::{rand_core::RngCore, OsRng};
use sha2::{Digest, Sha256};
use tokio::sync::watch;
use tokio::time::Instant;

use super::transfer_saver::{SaveError, TransferSaver};
use crate::sync_encryption::base64url;

const MAX_WAIT_FOR_SENDER: Duration = Duration::from_secs(15);
const MAX_SENDER_SILENCE: Duration = Duration::from_secs(30);

pub trait TransferCard: Send + Sync + 'static {
    fn still_wants_files(&self) -> bool;
    fn add_received_bytes(&self, plaintext_bytes: u64);
}

#[derive(Clone, Debug)]
pub enum SessionEnd {
    Saved(Vec<PathBuf>),
    GivenUp,
}

#[derive(Debug, thiserror::Error)]
pub enum SessionError {
    #[error("the user declined the files")]
    Declined,
    #[error("the transfer has ended")]
    Ended,
    #[error(transparent)]
    Save(#[from] SaveError),
}

pub struct DirectSession {
    token_digest: [u8; 32],
    saver: tokio::sync::Mutex<TransferSaver>,
    card: Box<dyn TransferCard>,
    give_up_at: Mutex<Instant>,
    end: watch::Sender<Option<SessionEnd>>,
}

impl DirectSession {
    pub fn new(saver: TransferSaver, card: Box<dyn TransferCard>) -> (Self, String) {
        let mut token = [0u8; 32];
        OsRng.fill_bytes(&mut token);
        let token = base64url::encode(&token);
        let session = Self {
            token_digest: Sha256::digest(&token).into(),
            saver: tokio::sync::Mutex::new(saver),
            card,
            give_up_at: Mutex::new(Instant::now() + MAX_WAIT_FOR_SENDER),
            end: watch::Sender::new(None),
        };
        (session, token)
    }

    /// Compares digests, so the time it takes says nothing about the token.
    pub fn is_sender_token(&self, token: &str) -> bool {
        <[u8; 32]>::from(Sha256::digest(token)) == self.token_digest
    }

    pub async fn save_chunk(
        &self,
        file_index: usize,
        chunk_index: u64,
        sealed: &[u8],
    ) -> Result<(), SessionError> {
        let mut saver = self.saver.lock().await;
        self.check_running()?;
        let received = saver.save_chunk(file_index, chunk_index, sealed).await?;
        self.card.add_received_bytes(received);
        self.extend_deadline();
        Ok(())
    }

    pub async fn finish(&self) -> Result<(), SessionError> {
        let mut saver = self.saver.lock().await;
        self.check_running()?;
        let saved_paths = saver.finish().await?;
        self.end.send_replace(Some(SessionEnd::Saved(saved_paths)));
        Ok(())
    }

    pub async fn give_up(&self) {
        let mut saver = self.saver.lock().await;
        if self.end.borrow().is_some() {
            return;
        }
        saver.remove_partial_files().await;
        self.end.send_replace(Some(SessionEnd::GivenUp));
    }

    pub async fn wait_for_end(&self) -> SessionEnd {
        let mut updates = self.end.subscribe();
        let end = updates.wait_for(Option::is_some).await;
        let end = end.expect("the session outlives this wait");
        end.clone().expect("the wait is for an end")
    }

    pub async fn wait_until_sender_is_silent(&self) {
        loop {
            let give_up_at = *self.give_up_at();
            if give_up_at <= Instant::now() {
                return;
            }
            tokio::time::sleep_until(give_up_at).await;
        }
    }

    fn check_running(&self) -> Result<(), SessionError> {
        if self.end.borrow().is_some() {
            return Err(SessionError::Ended);
        }
        if !self.card.still_wants_files() {
            return Err(SessionError::Declined);
        }
        Ok(())
    }

    pub fn extend_deadline(&self) {
        *self.give_up_at() = Instant::now() + MAX_SENDER_SILENCE;
    }

    fn give_up_at(&self) -> MutexGuard<'_, Instant> {
        self.give_up_at
            .lock()
            .unwrap_or_else(PoisonError::into_inner)
    }
}
