use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::sync::Arc;

use reqwest::{Client, Method, StatusCode};
use tokio::task::JoinHandle;

use super::certificate::TransferCertificate;
use super::listener::{listen, serve_transfer};
use super::session::{DirectSession, SessionEnd, TransferCard};
use super::transfer_saver::{ExpectedFile, TransferSaver};
use crate::file_transfers::chunk_cipher::{seal_chunk, ChunkPosition, FileKey};
use crate::file_transfers::limits::{count_chunks, sealed_size_of, FILE_CHUNK_SIZE};
use crate::file_transfers::protocol::SealedFileSize;
use crate::file_transfers::state::OfferedFile;

const KEY: FileKey = [7; 32];
const TRANSFER_ID: &str = "t-1";

#[derive(Default)]
struct FakeCard {
    received_bytes: AtomicU64,
    is_cancelled: AtomicBool,
}

impl TransferCard for Arc<FakeCard> {
    fn still_wants_files(&self) -> bool {
        !self.is_cancelled.load(Ordering::Relaxed)
    }

    fn add_received_bytes(&self, plaintext_bytes: u64) {
        self.received_bytes
            .fetch_add(plaintext_bytes, Ordering::Relaxed);
    }
}

struct Transfer {
    folder: PathBuf,
    card: Arc<FakeCard>,
    client: Client,
    url: String,
    token: String,
    end: JoinHandle<SessionEnd>,
}

impl Transfer {
    async fn start(test_name: &str, files: &[(&str, u64)]) -> Self {
        let folder = std::env::temp_dir().join(format!(
            "mexboard-direct-{test_name}-{}",
            std::process::id()
        ));
        std::fs::create_dir_all(&folder).unwrap();
        let expected_files = files.iter().map(|(name, size)| ExpectedFile {
            name: (*name).to_owned(),
            size: *size,
            offered: OfferedFile {
                key: KEY,
                sealed: SealedFileSize {
                    sealed_size: sealed_size_of(*size),
                    chunk_count: count_chunks(*size),
                },
                encoding: None,
            },
        });
        let saver =
            TransferSaver::new(TRANSFER_ID.into(), folder.clone(), expected_files.collect());
        let card = Arc::new(FakeCard::default());
        let (session, token) = DirectSession::new(saver, Box::new(card.clone()));
        let listener = listen().await.unwrap();
        let url = format!(
            "https://127.0.0.1:{}",
            listener.local_addr().unwrap().port()
        );
        let acceptor = TransferCertificate::generate().unwrap().acceptor;
        Self {
            folder,
            card,
            client: Client::builder()
                .danger_accept_invalid_certs(true)
                .no_proxy()
                .build()
                .unwrap(),
            url,
            token,
            end: tokio::spawn(serve_transfer(listener, acceptor, Arc::new(session))),
        }
    }

    async fn request(&self, method: Method, path: &str, body: Vec<u8>) -> StatusCode {
        let request = self.client.request(method, format!("{}{path}", self.url));
        let response = request.bearer_auth(&self.token).body(body).send().await;
        response.unwrap().status()
    }

    async fn send_chunk(&self, file: (usize, &[u8]), chunk_index: u64) -> StatusCode {
        let (file_index, contents) = file;
        let chunks: Vec<&[u8]> = contents.chunks(FILE_CHUNK_SIZE as usize).collect();
        let position = ChunkPosition {
            transfer_id: TRANSFER_ID,
            file_index,
            chunk_index,
            is_last_chunk: chunk_index as usize + 1 == chunks.len(),
        };
        let sealed = seal_chunk(&KEY, position, chunks[chunk_index as usize]);
        let path = format!("/files/{file_index}/chunks/{chunk_index}");
        self.request(Method::PUT, &path, sealed).await
    }

    fn files_left(&self) -> usize {
        std::fs::read_dir(&self.folder).unwrap().count()
    }
}

impl Drop for Transfer {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.folder);
    }
}

#[tokio::test]
async fn saves_every_file_and_stops_listening() {
    let movie: Vec<u8> = (0..FILE_CHUNK_SIZE + 9).map(|byte| byte as u8).collect();
    let files = [("../movie.mp4", movie.len() as u64), ("note.txt", 2)];
    let mut transfer = Transfer::start("saves", &files).await;

    let hello = transfer.request(Method::GET, "/hello", vec![]).await;
    assert_eq!(hello, StatusCode::NO_CONTENT);
    for (file, chunk_index) in [((0, &movie[..]), 0), ((0, &movie[..]), 1), ((1, b"hi"), 0)] {
        assert_eq!(
            transfer.send_chunk(file, chunk_index).await,
            StatusCode::NO_CONTENT
        );
    }
    let complete = transfer.request(Method::POST, "/complete", vec![]).await;
    assert_eq!(complete, StatusCode::NO_CONTENT);

    let SessionEnd::Saved(paths) = (&mut transfer.end).await.unwrap() else {
        panic!("the files weren't saved");
    };
    assert_eq!(paths[0], transfer.folder.join("_movie.mp4"));
    assert_eq!(std::fs::read(&paths[0]).unwrap(), movie);
    assert_eq!(std::fs::read(&paths[1]).unwrap(), b"hi");
    assert_eq!(transfer.files_left(), 2);
    let received = transfer.card.received_bytes.load(Ordering::Relaxed);
    assert_eq!(received, movie.len() as u64 + 2);
    let hello = transfer
        .client
        .get(format!("{}/hello", transfer.url))
        .send();
    assert!(hello.await.is_err());
}

#[tokio::test]
async fn a_stranger_is_refused_and_changes_nothing() {
    let transfer = Transfer::start("stranger", &[("note.txt", 2)]).await;
    for path in ["/hello", "/files/0/chunks/0"] {
        let url = format!("{}{path}", transfer.url);
        let request = transfer.client.put(url).bearer_auth("guess").body("hi");
        let status = request.send().await.unwrap().status();
        assert_eq!(status, StatusCode::UNAUTHORIZED);
    }
    assert_eq!(
        transfer.send_chunk((0, b"hi"), 0).await,
        StatusCode::NO_CONTENT
    );
}

async fn assert_gives_up(
    test_name: &str,
    bad_request: (Method, &str, Vec<u8>),
    refusal: StatusCode,
) {
    let movie = vec![1; FILE_CHUNK_SIZE as usize + 9];
    let mut transfer = Transfer::start(test_name, &[("movie.mp4", movie.len() as u64)]).await;
    assert_eq!(
        transfer.send_chunk((0, &movie), 0).await,
        StatusCode::NO_CONTENT
    );
    assert_eq!(transfer.files_left(), 1);

    let (method, path, body) = bad_request;
    assert_eq!(transfer.request(method, path, body).await, refusal);
    let end = (&mut transfer.end).await.unwrap();
    assert!(matches!(end, SessionEnd::GivenUp));
    assert_eq!(transfer.files_left(), 0);
}

#[tokio::test]
async fn a_damaged_chunk_ends_the_transfer() {
    let damaged = (Method::PUT, "/files/0/chunks/1", vec![0; 9 + 40]);
    assert_gives_up("damaged", damaged, StatusCode::UNPROCESSABLE_ENTITY).await;
}

#[tokio::test]
async fn a_chunk_out_of_order_ends_the_transfer() {
    let repeated = (Method::PUT, "/files/0/chunks/0", vec![0; 40]);
    assert_gives_up("out-of-order", repeated, StatusCode::CONFLICT).await;
}

#[tokio::test]
async fn a_chunk_that_is_too_large_ends_the_transfer() {
    let too_large = vec![0; FILE_CHUNK_SIZE as usize + 42];
    let request = (Method::PUT, "/files/0/chunks/1", too_large);
    assert_gives_up("too-large", request, StatusCode::BAD_REQUEST).await;
}

#[tokio::test]
async fn completing_too_early_ends_the_transfer() {
    let complete = (Method::POST, "/complete", vec![]);
    assert_gives_up("too-early", complete, StatusCode::CONFLICT).await;
}

#[tokio::test]
async fn the_sender_can_cancel() {
    let cancel = (Method::DELETE, "/transfer", vec![]);
    assert_gives_up("cancel", cancel, StatusCode::NO_CONTENT).await;
}

#[tokio::test]
async fn tells_the_sender_when_the_user_cancels_here() {
    let mut transfer = Transfer::start("declined", &[("note.txt", 2)]).await;
    transfer.card.is_cancelled.store(true, Ordering::Relaxed);
    assert_eq!(transfer.send_chunk((0, b"hi"), 0).await, StatusCode::GONE);
    let end = (&mut transfer.end).await.unwrap();
    assert!(matches!(end, SessionEnd::GivenUp));
}

#[tokio::test(start_paused = true)]
async fn stops_listening_when_nobody_comes() {
    let mut transfer = Transfer::start("silence", &[("note.txt", 2)]).await;
    let end = (&mut transfer.end).await.unwrap();
    assert!(matches!(end, SessionEnd::GivenUp));
}
