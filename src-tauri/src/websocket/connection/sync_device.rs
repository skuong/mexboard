use std::future::Future;

use super::ConnectionStatus;

pub struct OutgoingClip {
    pub content: String,
    pub is_encrypted: bool,
}

pub trait SyncDevice: Send + Sync {
    fn prepare_to_connect(&self) -> impl Future<Output = ()> + Send;

    fn newest_clip_at(&self) -> i64;

    fn start_work_that_needs_sync(&self);

    fn receive_frame(&self, frame: &str) -> impl Future<Output = ()> + Send;

    fn seal_for_sending(&self, text: &str) -> Result<OutgoingClip, String>;

    fn show_status(&self, status: ConnectionStatus);
}
