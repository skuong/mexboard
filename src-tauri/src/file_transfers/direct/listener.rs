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

use super::certificate::{SetupError, TransferCertificate};
use super::local_addresses::local_addresses;
use super::messages::DirectEndpoint;
use super::requests::{answer_request, DirectSession};

const MAX_CONNECTIONS: usize = 8;
const HANDSHAKE_TIMEOUT: Duration = Duration::from_secs(5);
const LAST_ANSWER_TIMEOUT: Duration = Duration::from_secs(5);

/// Takes connections for one transfer only.
pub struct DirectListener {
    listener: TcpListener,
    port: u16,
    certificate: TransferCertificate,
}

impl DirectListener {
    pub async fn open() -> Result<Self, SetupError> {
        let listener = TcpListener::bind((Ipv4Addr::UNSPECIFIED, 0)).await?;
        Ok(Self {
            port: listener.local_addr()?.port(),
            listener,
            certificate: TransferCertificate::generate()?,
        })
    }

    pub fn endpoint(&self, token: String) -> DirectEndpoint {
        DirectEndpoint {
            addresses: local_addresses(),
            port: self.port,
            certificate_sha256: self.certificate.fingerprint.clone(),
            token,
        }
    }

    pub async fn serve<Session: DirectSession>(self, session: Arc<Session>) -> Session::End {
        let last_answers = GracefulShutdown::new();
        let mut connections = JoinSet::new();
        let end = loop {
            tokio::select! {
                end = session.wait_for_end() => break end,
                () = session.other_device().wait_until_silent() => session.give_up().await,
                Some(_) = connections.join_next() => {}
                accepted = self.listener.accept(), if connections.len() < MAX_CONNECTIONS => match accepted {
                    Ok((stream, _)) => {
                        let (acceptor, session) = (self.certificate.acceptor.clone(), session.clone());
                        connections.spawn(serve_connection(stream, acceptor, session, last_answers.watcher()));
                    }
                    Err(error) => {
                        log::warn!("A direct transfer can't take connections: {error}");
                        session.give_up().await;
                    }
                },
            }
        };
        drop(self.listener);
        let _ = timeout(LAST_ANSWER_TIMEOUT, last_answers.shutdown()).await;
        end
    }
}

async fn serve_connection(
    stream: TcpStream,
    acceptor: TlsAcceptor,
    session: Arc<impl DirectSession>,
    last_answer: Watcher,
) {
    let Ok(Ok(stream)) = timeout(HANDSHAKE_TIMEOUT, acceptor.accept(stream)).await else {
        return;
    };
    let service = service_fn(|request| answer_request(session.as_ref(), request));
    let connection = http1::Builder::new()
        .timer(TokioTimer::new())
        .serve_connection(TokioIo::new(stream), service);
    if let Err(error) = last_answer.watch(connection).await {
        log::debug!("A direct transfer's connection ended early: {error}");
    }
}
