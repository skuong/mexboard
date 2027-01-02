use std::sync::{Mutex, MutexGuard, PoisonError};

use tokio::sync::mpsc::{channel, Receiver, Sender};

use super::clips_to_send::ClipsToSend;
use super::ConnectionStatus;

const MAX_WAITING_MESSAGES: usize = 32;

#[derive(Default)]
pub struct SyncConnection {
    pub clips_to_send: ClipsToSend,
    status: Mutex<ConnectionStatus>,
    message_sender: Mutex<Option<Sender<String>>>,
}

impl SyncConnection {
    pub fn status(&self) -> ConnectionStatus {
        *lock(&self.status)
    }

    pub async fn send_message(&self, message: String) -> Result<(), String> {
        let sender = lock(&self.message_sender).clone().ok_or("Not connected")?;
        sender
            .send(message)
            .await
            .map_err(|_| "Not connected".to_string())
    }

    pub(super) fn open(&self) -> Receiver<String> {
        let (sender, messages_to_send) = channel(MAX_WAITING_MESSAGES);
        *lock(&self.message_sender) = Some(sender);
        *lock(&self.status) = ConnectionStatus::Connected;
        messages_to_send
    }

    pub(super) fn close(&self, status: ConnectionStatus) {
        *lock(&self.message_sender) = None;
        *lock(&self.status) = status;
    }

    pub fn turn_off(&self) {
        self.close(ConnectionStatus::Off);
        self.clips_to_send.clear();
    }
}

fn lock<T>(mutex: &Mutex<T>) -> MutexGuard<'_, T> {
    mutex.lock().unwrap_or_else(PoisonError::into_inner)
}
