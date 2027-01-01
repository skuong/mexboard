use std::path::PathBuf;
use std::time::Duration;

use http_body_util::{BodyExt, Limited};
use hyper::body::{Bytes, Incoming};
use hyper::{Method, Request, StatusCode};
use tokio::sync::Mutex;

use super::transfer_saver::{SaveError, TransferSaver};
use crate::file_transfers::direct::end_signal::EndSignal;
use crate::file_transfers::direct::other_device::OtherDevice;
use crate::file_transfers::direct::requests::{done, Answer, DirectSession, Refusal};
use crate::file_transfers::limits::{
    CHUNK_ENCODING_LENGTH, FILE_CHUNK_SIZE, SEALED_CHUNK_OVERHEAD,
};

const MAX_WAIT_FOR_PHONE: Duration = Duration::from_secs(15);
const LARGEST_SEALED_CHUNK: usize =
    (FILE_CHUNK_SIZE + CHUNK_ENCODING_LENGTH + SEALED_CHUNK_OVERHEAD) as usize;

const DECLINED: Refusal = Refusal::new(StatusCode::GONE, "declined");
const INCOMPLETE_CHUNK: Refusal = Refusal::new(StatusCode::BAD_REQUEST, "incomplete-chunk");

pub trait ReceivingCard: Send + Sync + 'static {
    fn still_wants_files(&self) -> bool;
    fn add_received_bytes(&self, plaintext_bytes: u64);
}

#[derive(Clone, Debug)]
pub enum ReceivingEnd {
    Saved(Vec<PathBuf>),
    GivenUp,
}

impl From<SaveError> for Refusal {
    fn from(error: SaveError) -> Self {
        match error {
            SaveError::OutOfOrder => Self::OUT_OF_ORDER,
            SaveError::Damaged => Self::new(StatusCode::UNPROCESSABLE_ENTITY, "damaged"),
            SaveError::Disk(error) => {
                log::warn!("Could not save files from another device: {error}");
                Self::new(StatusCode::INSUFFICIENT_STORAGE, "not-saved")
            }
        }
    }
}

pub struct ReceivingSession {
    phone: OtherDevice,
    saver: Mutex<TransferSaver>,
    card: Box<dyn ReceivingCard>,
    end: EndSignal<ReceivingEnd>,
}

impl ReceivingSession {
    pub fn new(saver: TransferSaver, card: Box<dyn ReceivingCard>) -> (Self, String) {
        let (phone, token) = OtherDevice::expect_within(MAX_WAIT_FOR_PHONE);
        let session = Self {
            phone,
            saver: Mutex::new(saver),
            card,
            end: EndSignal::new(),
        };
        (session, token)
    }

    async fn save_chunk(
        &self,
        file_index: usize,
        chunk_index: u64,
        sealed: &[u8],
    ) -> Result<(), Refusal> {
        let mut saver = self.saver.lock().await;
        self.check_running()?;
        let received = saver.save_chunk(file_index, chunk_index, sealed).await?;
        self.card.add_received_bytes(received);
        self.phone.extend_deadline();
        Ok(())
    }

    async fn finish(&self) -> Result<(), Refusal> {
        let mut saver = self.saver.lock().await;
        self.check_running()?;
        let saved_paths = saver.finish().await?;
        self.end.announce(ReceivingEnd::Saved(saved_paths));
        Ok(())
    }

    fn check_running(&self) -> Result<(), Refusal> {
        if self.end.has_ended() {
            return Err(Refusal::ENDED);
        }
        if !self.card.still_wants_files() {
            return Err(DECLINED);
        }
        Ok(())
    }
}

impl DirectSession for ReceivingSession {
    type End = ReceivingEnd;

    fn other_device(&self) -> &OtherDevice {
        &self.phone
    }

    async fn handle(&self, request: Request<Incoming>) -> Result<Answer, Refusal> {
        let path = request.uri().path().to_owned();
        let segments: Vec<&str> = path.trim_start_matches('/').split('/').collect();
        match (request.method(), segments.as_slice()) {
            (&Method::GET, ["hello"]) => {}
            (&Method::PUT, ["files", file_index, "chunks", chunk_index]) => {
                let (Ok(file_index), Ok(chunk_index)) = (file_index.parse(), chunk_index.parse())
                else {
                    return Err(Refusal::UNKNOWN_REQUEST);
                };
                let sealed = read_chunk(request.into_body()).await?;
                self.save_chunk(file_index, chunk_index, &sealed).await?;
            }
            (&Method::POST, ["complete"]) => self.finish().await?,
            (&Method::DELETE, ["transfer"]) => self.give_up().await,
            _ => return Err(Refusal::UNKNOWN_REQUEST),
        }
        Ok(done())
    }

    async fn give_up(&self) {
        let mut saver = self.saver.lock().await;
        if self.end.has_ended() {
            return;
        }
        saver.remove_partial_files().await;
        self.end.announce(ReceivingEnd::GivenUp);
    }

    async fn wait_for_end(&self) -> ReceivingEnd {
        self.end.wait().await
    }
}

async fn read_chunk(body: Incoming) -> Result<Bytes, Refusal> {
    Limited::new(body, LARGEST_SEALED_CHUNK)
        .collect()
        .await
        .map(|chunk| chunk.to_bytes())
        .map_err(|_| INCOMPLETE_CHUNK)
}
