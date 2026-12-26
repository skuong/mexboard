use std::net::Ipv4Addr;
use std::sync::Arc;
use std::time::Duration;

use hyper::server::conn::http1;
use hyper::service::service_fn;
use hyper_util::rt::{TokioIo, TokioTimer};
use hyper_util::server::graceful::{GracefulShutdown, Watcher};
use tokio::net::{TcpListener, TcpStream};
use tokio::task::JoinSet;
use tokio::time::timeout;
use tokio_rustls::TlsAcceptor;

use super::routes::answer_request;
use super::session::{DirectSession, SessionEnd};

const MAX_CONNECTIONS: usize = 8;
const HANDSHAKE_TIMEOUT: Duration = Duration::from_secs(5);
const LAST_ANSWER_TIMEOUT: Duration = Duration::from_secs(5);

pub async fn listen() -> std::io::Result<TcpListener> {
    TcpListener::bind((Ipv4Addr::UNSPECIFIED, 0)).await
}

pub async fn serve_transfer(
    listener: TcpListener,
    acceptor: TlsAcceptor,
    session: Arc<DirectSession>,
) -> SessionEnd {
    let last_answers = GracefulShutdown::new();
    let mut connections = JoinSet::new();
    let end = loop {
        tokio::select! {
            end = session.wait_for_end() => break end,
            () = session.wait_until_sender_is_silent() => session.give_up().await,
            Some(_) = connections.join_next() => {}
            accepted = listener.accept(), if connections.len() < MAX_CONNECTIONS => match accepted {
                Ok((stream, _)) => {
                    let (acceptor, session) = (acceptor.clone(), session.clone());
                    connections.spawn(serve_connection(stream, acceptor, session, last_answers.watcher()));
                }
                Err(error) => {
                    log::warn!("A direct transfer can't take connections: {error}");
                    session.give_up().await;
                }
            },
        }
    };
    drop(listener);
    let _ = timeout(LAST_ANSWER_TIMEOUT, last_answers.shutdown()).await;
    end
}

async fn serve_connection(
    stream: TcpStream,
    acceptor: TlsAcceptor,
    session: Arc<DirectSession>,
    last_answer: Watcher,
) {
    let Ok(Ok(stream)) = timeout(HANDSHAKE_TIMEOUT, acceptor.accept(stream)).await else {
        return;
    };
    let service = service_fn(|request| answer_request(&session, request));
    let connection = http1::Builder::new()
        .timer(TokioTimer::new())
        .serve_connection(TokioIo::new(stream), service);
    if let Err(error) = last_answer.watch(connection).await {
        log::debug!("A direct transfer's connection ended early: {error}");
    }
}
