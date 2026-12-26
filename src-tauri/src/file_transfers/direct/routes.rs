use std::convert::Infallible;

use http_body_util::{BodyExt, Full, Limited};
use hyper::body::{Bytes, Incoming};
use hyper::header::{HeaderMap, AUTHORIZATION, CONTENT_TYPE};
use hyper::{Method, Request, Response, StatusCode};
use serde_json::json;

use super::session::{DirectSession, SessionError};
use super::transfer_saver::SaveError;
use crate::file_transfers::limits::{
    CHUNK_ENCODING_LENGTH, FILE_CHUNK_SIZE, SEALED_CHUNK_OVERHEAD,
};

const LARGEST_SEALED_CHUNK: usize =
    (FILE_CHUNK_SIZE + CHUNK_ENCODING_LENGTH + SEALED_CHUNK_OVERHEAD) as usize;

struct Refusal {
    status: StatusCode,
    reason: &'static str,
}

impl Refusal {
    const NOT_THE_SENDER: Self = Self::new(StatusCode::UNAUTHORIZED, "not-the-sender");
    const UNKNOWN_REQUEST: Self = Self::new(StatusCode::NOT_FOUND, "unknown-request");
    const INCOMPLETE_CHUNK: Self = Self::new(StatusCode::BAD_REQUEST, "incomplete-chunk");

    const fn new(status: StatusCode, reason: &'static str) -> Self {
        Self { status, reason }
    }
}

impl From<SessionError> for Refusal {
    fn from(error: SessionError) -> Self {
        match error {
            SessionError::Declined => Self::new(StatusCode::GONE, "declined"),
            SessionError::Ended => Self::new(StatusCode::GONE, "ended"),
            SessionError::Save(SaveError::OutOfOrder) => {
                Self::new(StatusCode::CONFLICT, "out-of-order")
            }
            SessionError::Save(SaveError::Damaged) => {
                Self::new(StatusCode::UNPROCESSABLE_ENTITY, "damaged")
            }
            SessionError::Save(SaveError::Disk(error)) => {
                log::warn!("Could not save files from another device: {error}");
                Self::new(StatusCode::INSUFFICIENT_STORAGE, "not-saved")
            }
        }
    }
}

pub async fn answer_request(
    session: &DirectSession,
    request: Request<Incoming>,
) -> Result<Response<Full<Bytes>>, Infallible> {
    if !is_from_sender(session, request.headers()) {
        return Ok(refuse(&Refusal::NOT_THE_SENDER));
    }
    session.extend_deadline();
    Ok(match handle_sender_request(session, request).await {
        Ok(()) => respond(StatusCode::NO_CONTENT, Bytes::new()),
        Err(refusal) => {
            // There is no second try: the sender turns to the server instead.
            log::debug!("A direct transfer stopped: {}", refusal.reason);
            session.give_up().await;
            refuse(&refusal)
        }
    })
}

fn is_from_sender(session: &DirectSession, headers: &HeaderMap) -> bool {
    headers
        .get(AUTHORIZATION)
        .and_then(|value| value.to_str().ok()?.strip_prefix("Bearer "))
        .is_some_and(|token| session.is_sender_token(token))
}

async fn handle_sender_request(
    session: &DirectSession,
    request: Request<Incoming>,
) -> Result<(), Refusal> {
    let path = request.uri().path().to_owned();
    let segments: Vec<&str> = path.trim_start_matches('/').split('/').collect();
    match (request.method(), segments.as_slice()) {
        (&Method::GET, ["hello"]) => Ok(()),
        (&Method::PUT, ["files", file_index, "chunks", chunk_index]) => {
            let (Ok(file_index), Ok(chunk_index)) = (file_index.parse(), chunk_index.parse())
            else {
                return Err(Refusal::UNKNOWN_REQUEST);
            };
            let sealed = read_chunk(request.into_body()).await?;
            Ok(session.save_chunk(file_index, chunk_index, &sealed).await?)
        }
        (&Method::POST, ["complete"]) => Ok(session.finish().await?),
        (&Method::DELETE, ["transfer"]) => {
            session.give_up().await;
            Ok(())
        }
        _ => Err(Refusal::UNKNOWN_REQUEST),
    }
}

async fn read_chunk(body: Incoming) -> Result<Bytes, Refusal> {
    Limited::new(body, LARGEST_SEALED_CHUNK)
        .collect()
        .await
        .map(|chunk| chunk.to_bytes())
        .map_err(|_| Refusal::INCOMPLETE_CHUNK)
}

fn refuse(refusal: &Refusal) -> Response<Full<Bytes>> {
    let body = json!({ "reason": refusal.reason }).to_string();
    respond(refusal.status, body.into())
}

fn respond(status: StatusCode, body: Bytes) -> Response<Full<Bytes>> {
    let mut response = Response::new(Full::new(body));
    *response.status_mut() = status;
    response.headers_mut().insert(
        CONTENT_TYPE,
        "application/json".parse().expect("a valid header"),
    );
    response
}
