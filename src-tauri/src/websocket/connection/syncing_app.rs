use std::future::Future;

use super::ConnectionStatus;

pub struct SealedClip {
    pub content: String,
    pub is_encrypted: bool,
}

pub trait SyncingApp: Send + Sync {
    fn prepare_encryption(&self) -> impl Future<Output = ()> + Send;
    fn start_file_transfers(&self);
    fn newest_clip_time(&self) -> i64;
    fn seal_clip(&self, text: &str) -> Result<SealedClip, String>;
    fn handle_server_message(&self, message: &str) -> impl Future<Output = ()> + Send;
    fn show_status(&self, status: ConnectionStatus);
}
