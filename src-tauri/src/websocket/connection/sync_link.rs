use std::sync::{Mutex, MutexGuard};

use tokio::sync::mpsc::{channel, Receiver, Sender};

use super::unsent_clips::UnsentClips;
use super::ConnectionStatus;

const MOST_FRAMES_WAITING: usize = 32;

#[derive(Default)]
struct OpenEnd {
    status: ConnectionStatus,
    frames: Option<Sender<String>>,
}

#[derive(Default)]
pub struct SyncLink {
    pub unsent_clips: UnsentClips,
    open_end: Mutex<OpenEnd>,
}

impl SyncLink {
    pub fn status(&self) -> ConnectionStatus {
        self.lock().status
    }

    pub async fn send_frame(&self, frame: String) -> Result<(), String> {
        let frames = self.lock().frames.clone().ok_or("Not connected")?;
        frames
            .send(frame)
            .await
            .map_err(|_| "Not connected".to_string())
    }

    pub(super) fn open(&self) -> Receiver<String> {
        let (sender, receiver) = channel(MOST_FRAMES_WAITING);
        *self.lock() = OpenEnd {
            status: ConnectionStatus::Connected,
            frames: Some(sender),
        };
        receiver
    }

    pub(super) fn close(&self, status: ConnectionStatus) {
        *self.lock() = OpenEnd {
            status,
            frames: None,
        };
    }

    pub fn turn_off(&self) {
        self.close(ConnectionStatus::Off);
        self.unsent_clips.forget_all();
    }

    fn lock(&self) -> MutexGuard<'_, OpenEnd> {
        self.open_end
            .lock()
            .unwrap_or_else(|poisoned| poisoned.into_inner())
    }
}
