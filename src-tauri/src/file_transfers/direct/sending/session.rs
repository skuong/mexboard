use std::sync::Arc;
use std::time::Duration;

use hyper::body::Incoming;
use hyper::{Method, Request, StatusCode};
use tokio::sync::Mutex;

use super::transfer_sealer::{SealError, TransferSealer};
use crate::file_transfers::direct::end_signal::EndSignal;
use crate::file_transfers::direct::other_device::OtherDevice;
use crate::file_transfers::direct::problem::DirectProblem;
use crate::file_transfers::direct::requests::{done, send_bytes, Answer, DirectSession, Refusal};
use crate::file_transfers::sealed_transfer::SealedTransfer;

const MAX_WAIT_FOR_SIGN_OF_PHONE: Duration = Duration::from_secs(4);
const MAX_WAIT_WHILE_PHONE_TRIES: Duration = Duration::from_secs(10);

const CANCELLED: Refusal = Refusal::new(StatusCode::GONE, "cancelled");

pub trait SendingCard: Send + Sync + 'static {
    fn is_cancelled(&self) -> bool;
    fn show_connected(&self);
    fn add_sent_bytes(&self, plaintext_bytes: u64);
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum SendingEnd {
    Received,
    Declined,
    GivenUp(Option<DirectProblem>),
}

impl From<SealError> for Refusal {
    fn from(error: SealError) -> Self {
        match error {
            SealError::OutOfOrder => Self::OUT_OF_ORDER,
            SealError::FileChanged(_) => Self::new(StatusCode::GONE, "file-changed"),
        }
    }
}

pub struct SendingSession {
    phone: OtherDevice,
    sealer: Mutex<TransferSealer>,
    card: Box<dyn SendingCard>,
    end: EndSignal<SendingEnd>,
}

impl SendingSession {
    pub fn new(transfer: Arc<SealedTransfer>, card: Box<dyn SendingCard>) -> (Self, String) {
        let (phone, token) = OtherDevice::expect_within(MAX_WAIT_FOR_SIGN_OF_PHONE);
        let session = Self {
            phone,
            sealer: Mutex::new(TransferSealer::new(transfer)),
            card,
            end: EndSignal::new(),
        };
        (session, token)
    }

    pub fn wait_while_phone_tries(&self) {
        self.phone.keep_waiting_for(MAX_WAIT_WHILE_PHONE_TRIES);
    }

    pub async fn stop_waiting_for_phone(&self, problem: Option<DirectProblem>) {
        self.end_unless_ended(SendingEnd::GivenUp(problem)).await;
    }

    async fn send_chunk(&self, file_index: usize, chunk_index: u64) -> Result<Answer, Refusal> {
        let mut sealer = self.sealer.lock().await;
        self.check_running()?;
        let chunk = sealer.seal_chunk(file_index, chunk_index).await?;
        self.card.add_sent_bytes(chunk.plaintext_length);
        Ok(send_bytes(chunk.bytes))
    }

    async fn finish(&self) -> Result<(), Refusal> {
        let sealer = self.sealer.lock().await;
        self.check_running()?;
        if !sealer.is_finished() {
            return Err(Refusal::OUT_OF_ORDER);
        }
        self.end.announce(SendingEnd::Received);
        Ok(())
    }

    async fn end_unless_ended(&self, end: SendingEnd) {
        let _sealer = self.sealer.lock().await;
        if !self.end.has_ended() {
            self.end.announce(end);
        }
    }

    fn check_running(&self) -> Result<(), Refusal> {
        if self.end.has_ended() {
            return Err(Refusal::ENDED);
        }
        if self.card.is_cancelled() {
            return Err(CANCELLED);
        }
        Ok(())
    }
}

impl DirectSession for SendingSession {
    type End = SendingEnd;

    fn other_device(&self) -> &OtherDevice {
        &self.phone
    }

    async fn handle(&self, request: Request<Incoming>) -> Result<Answer, Refusal> {
        let path = request.uri().path().to_owned();
        let segments: Vec<&str> = path.trim_start_matches('/').split('/').collect();
        match (request.method(), segments.as_slice()) {
            (&Method::GET, ["hello"]) => self.card.show_connected(),
            (&Method::GET, ["files", file_index, "chunks", chunk_index]) => {
                let (Ok(file_index), Ok(chunk_index)) = (file_index.parse(), chunk_index.parse())
                else {
                    return Err(Refusal::UNKNOWN_REQUEST);
                };
                return self.send_chunk(file_index, chunk_index).await;
            }
            (&Method::POST, ["complete"]) => self.finish().await?,
            (&Method::DELETE, ["transfer"]) => self.end_unless_ended(SendingEnd::Declined).await,
            _ => return Err(Refusal::UNKNOWN_REQUEST),
        }
        Ok(done())
    }

    async fn give_up(&self) {
        self.end_unless_ended(SendingEnd::GivenUp(None)).await;
    }

    async fn wait_for_end(&self) -> SendingEnd {
        self.end.wait().await
    }
}
