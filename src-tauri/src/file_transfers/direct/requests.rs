use std::convert::Infallible;
use std::future::Future;

use http_body_util::Full;
use hyper::body::{Bytes, Incoming};
use hyper::header::{HeaderMap, HeaderValue, AUTHORIZATION, CONTENT_TYPE};
use hyper::{Request, Response, StatusCode};
use serde_json::json;

use super::other_device::OtherDevice;

pub type Answer = Response<Full<Bytes>>;

pub struct Refusal {
    status: StatusCode,
    reason: &'static str,
}

impl Refusal {
    const UNKNOWN_DEVICE: Self = Self::new(StatusCode::UNAUTHORIZED, "unknown-device");
    pub const UNKNOWN_REQUEST: Self = Self::new(StatusCode::NOT_FOUND, "unknown-request");
    pub const OUT_OF_ORDER: Self = Self::new(StatusCode::CONFLICT, "out-of-order");
    pub const ENDED: Self = Self::new(StatusCode::GONE, "ended");

    pub const fn new(status: StatusCode, reason: &'static str) -> Self {
        Self { status, reason }
    }
}

pub trait DirectSession: Send + Sync + 'static {
    type End: Send;

    fn other_device(&self) -> &OtherDevice;

    fn handle(
        &self,
        request: Request<Incoming>,
    ) -> impl Future<Output = Result<Answer, Refusal>> + Send;

    fn give_up(&self) -> impl Future<Output = ()> + Send;

    fn wait_for_end(&self) -> impl Future<Output = Self::End> + Send;
}

pub async fn answer_request(
    session: &impl DirectSession,
    request: Request<Incoming>,
) -> Result<Answer, Infallible> {
    if !is_from(session.other_device(), request.headers()) {
        return Ok(refuse(&Refusal::UNKNOWN_DEVICE));
    }
    session.other_device().extend_deadline();
    Ok(match session.handle(request).await {
        Ok(answer) => answer,
        Err(refusal) => {
            // There is no second try: the files go through the server instead.
            log::debug!("A direct transfer stopped: {}", refusal.reason);
            session.give_up().await;
            refuse(&refusal)
        }
    })
}

fn is_from(device: &OtherDevice, headers: &HeaderMap) -> bool {
    headers
        .get(AUTHORIZATION)
        .and_then(|value| value.to_str().ok()?.strip_prefix("Bearer "))
        .is_some_and(|token| device.has_token(token))
}

pub fn done() -> Answer {
    let mut answer = Response::default();
    *answer.status_mut() = StatusCode::NO_CONTENT;
    answer
}

pub fn send_bytes(bytes: Vec<u8>) -> Answer {
    with_content_type("application/octet-stream", bytes.into())
}

fn refuse(refusal: &Refusal) -> Answer {
    let body = json!({ "reason": refusal.reason }).to_string();
    let mut answer = with_content_type("application/json", body.into());
    *answer.status_mut() = refusal.status;
    answer
}

fn with_content_type(content_type: &'static str, body: Bytes) -> Answer {
    let mut answer = Response::new(Full::new(body));
    answer
        .headers_mut()
        .insert(CONTENT_TYPE, HeaderValue::from_static(content_type));
    answer
}
