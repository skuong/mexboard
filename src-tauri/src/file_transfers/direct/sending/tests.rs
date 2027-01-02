use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::sync::Arc;

use reqwest::{Client, Method, Response, StatusCode};
use tokio::task::JoinHandle;
use tokio::time::Instant;

use super::session::{SendingCard, SendingEnd, SendingSession};
use crate::file_transfers::chunk_cipher::{open_chunk, ChunkPosition};
use crate::file_transfers::direct::listener::DirectListener;
use crate::file_transfers::direct::problem::DirectProblem;
use crate::file_transfers::files_to_send::files_to_send;
use crate::file_transfers::limits::FILE_CHUNK_SIZE;
use crate::file_transfers::sealed_transfer::SealedTransfer;
use crate::sync_encryption::SyncKey;

#[derive(Default)]
struct FakeCard {
    is_connected: AtomicBool,
    is_cancelled: AtomicBool,
    sent_bytes: AtomicU64,
}

impl SendingCard for Arc<FakeCard> {
    fn is_cancelled(&self) -> bool {
        self.is_cancelled.load(Ordering::Relaxed)
    }

    fn show_connected(&self) {
        self.is_connected.store(true, Ordering::Relaxed);
    }

    fn add_sent_bytes(&self, plaintext_bytes: u64) {
        self.sent_bytes
            .fetch_add(plaintext_bytes, Ordering::Relaxed);
    }
}

struct Transfer {
    folder: PathBuf,
    sealed: Arc<SealedTransfer>,
    card: Arc<FakeCard>,
    client: Client,
    url: String,
    token: String,
    session: Arc<SendingSession>,
    end: JoinHandle<SendingEnd>,
}

impl Transfer {
    async fn offer(test_name: &str, contents: &[&[u8]]) -> Self {
        let folder =
            std::env::temp_dir().join(format!("mexboard-offer-{test_name}-{}", std::process::id()));
        std::fs::create_dir_all(&folder).unwrap();
        let mut paths = vec![];
        for (index, content) in contents.iter().enumerate() {
            let path = folder.join(format!("file-{index}"));
            std::fs::write(&path, content).unwrap();
            paths.push(path.to_string_lossy().into_owned());
        }
        let files = files_to_send(paths).await.unwrap();
        let sealed = Arc::new(SealedTransfer::new(&SyncKey::generate(), files));

        let card = Arc::new(FakeCard::default());
        let (session, token) = SendingSession::new(sealed.clone(), Box::new(card.clone()));
        let session = Arc::new(session);
        let listener = DirectListener::open().await.unwrap();
        let endpoint = listener.endpoint(token);
        Self {
            folder,
            sealed,
            card,
            client: Client::builder()
                .danger_accept_invalid_certs(true)
                .no_proxy()
                .build()
                .unwrap(),
            url: format!("https://127.0.0.1:{}", endpoint.port),
            token: endpoint.token,
            session: session.clone(),
            end: tokio::spawn(listener.serve(session)),
        }
    }

    async fn request(&self, method: Method, path: &str) -> Response {
        let request = self.client.request(method, format!("{}{path}", self.url));
        request.bearer_auth(&self.token).send().await.unwrap()
    }

    async fn fetch_chunk(&self, file_index: usize, chunk_index: u64, is_last: bool) -> Vec<u8> {
        let path = format!("/files/{file_index}/chunks/{chunk_index}");
        let answer = self.request(Method::GET, &path).await;
        assert_eq!(answer.status(), StatusCode::OK);
        let position = ChunkPosition {
            transfer_id: &self.sealed.id,
            file_index,
            chunk_index,
            is_last_chunk: is_last,
        };
        let key = &self.sealed.files[file_index].key;
        open_chunk(key, position, &answer.bytes().await.unwrap()).unwrap()
    }

    async fn end(&mut self) -> SendingEnd {
        (&mut self.end).await.unwrap()
    }
}

impl Drop for Transfer {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.folder);
    }
}

#[tokio::test]
async fn hands_over_every_file_and_stops_listening() {
    let movie: Vec<u8> = (0..FILE_CHUNK_SIZE + 9).map(|byte| byte as u8).collect();
    let mut transfer = Transfer::offer("all", &[&movie, b""]).await;

    let hello = transfer.request(Method::GET, "/hello").await;
    assert_eq!(hello.status(), StatusCode::NO_CONTENT);
    assert!(transfer.card.is_connected.load(Ordering::Relaxed));

    let mut received = transfer.fetch_chunk(0, 0, false).await;
    received.extend(transfer.fetch_chunk(0, 1, true).await);
    assert_eq!(received, movie);
    assert!(transfer.fetch_chunk(1, 0, true).await.is_empty());
    let sent_bytes = transfer.card.sent_bytes.load(Ordering::Relaxed);
    assert_eq!(sent_bytes, movie.len() as u64);

    let complete = transfer.request(Method::POST, "/complete").await;
    assert_eq!(complete.status(), StatusCode::NO_CONTENT);
    assert_eq!(transfer.end().await, SendingEnd::Received);
    let hello = transfer.client.get(format!("{}/hello", transfer.url));
    assert!(hello.send().await.is_err());
}

#[tokio::test]
async fn a_stranger_gets_nothing() {
    let transfer = Transfer::offer("stranger", &[b"hi"]).await;
    let url = format!("{}/files/0/chunks/0", transfer.url);
    let answer = transfer.client.get(url).bearer_auth("guess").send().await;
    assert_eq!(answer.unwrap().status(), StatusCode::UNAUTHORIZED);
    assert_eq!(transfer.fetch_chunk(0, 0, true).await, b"hi");
}

#[tokio::test]
async fn the_user_can_stop_the_files_on_the_phone() {
    let mut transfer = Transfer::offer("declined", &[b"hi"]).await;
    let answer = transfer.request(Method::DELETE, "/transfer").await;
    assert_eq!(answer.status(), StatusCode::NO_CONTENT);
    assert_eq!(transfer.end().await, SendingEnd::Declined);
}

async fn assert_gives_up(transfer: &mut Transfer, method: Method, path: &str, status: StatusCode) {
    assert_eq!(transfer.request(method, path).await.status(), status);
    assert_eq!(transfer.end().await, SendingEnd::GivenUp(None));
}

#[tokio::test]
async fn a_chunk_out_of_order_ends_the_transfer() {
    let mut transfer = Transfer::offer("order", &[b"hi", b"there"]).await;
    let path = "/files/1/chunks/0";
    assert_gives_up(&mut transfer, Method::GET, path, StatusCode::CONFLICT).await;
}

#[tokio::test]
async fn completing_too_early_ends_the_transfer() {
    let mut transfer = Transfer::offer("early", &[b"hi"]).await;
    assert_gives_up(
        &mut transfer,
        Method::POST,
        "/complete",
        StatusCode::CONFLICT,
    )
    .await;
}

#[tokio::test]
async fn cancelling_here_ends_the_transfer() {
    let mut transfer = Transfer::offer("cancelled", &[b"hi"]).await;
    transfer.card.is_cancelled.store(true, Ordering::Relaxed);
    let path = "/files/0/chunks/0";
    assert_gives_up(&mut transfer, Method::GET, path, StatusCode::GONE).await;
}

#[tokio::test]
async fn a_file_that_changed_ends_the_transfer() {
    let mut transfer = Transfer::offer("changed", &[b"hello"]).await;
    std::fs::write(transfer.folder.join("file-0"), b"hi").unwrap();
    let path = "/files/0/chunks/0";
    assert_gives_up(&mut transfer, Method::GET, path, StatusCode::GONE).await;
}

#[tokio::test(start_paused = true)]
async fn stops_listening_when_the_phone_never_comes() {
    let mut transfer = Transfer::offer("silence", &[b"hi"]).await;
    let offered_at = Instant::now();
    assert_eq!(transfer.end().await, SendingEnd::GivenUp(None));
    assert_eq!(offered_at.elapsed().as_secs(), 4);
}

#[tokio::test(start_paused = true)]
async fn waits_longer_for_a_phone_that_is_trying_to_connect() {
    let mut transfer = Transfer::offer("trying", &[b"hi"]).await;
    let offered_at = Instant::now();
    transfer.session.wait_while_phone_tries();
    assert_eq!(transfer.end().await, SendingEnd::GivenUp(None));
    assert_eq!(offered_at.elapsed().as_secs(), 10);
}

#[tokio::test]
async fn ends_with_the_reason_that_the_phone_gives() {
    let mut transfer = Transfer::offer("reason", &[b"hi"]).await;
    let problem = Some(DirectProblem::VpnOnPhone);
    transfer.session.stop_waiting_for_phone(problem).await;
    assert_eq!(transfer.end().await, SendingEnd::GivenUp(problem));
}
