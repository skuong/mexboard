use futures_util::{SinkExt, StreamExt};
use serde_json::{json, Value};
use tokio::net::{TcpListener, TcpStream};
use tokio_tungstenite::tungstenite::handshake::server::{ErrorResponse, Request, Response};
use tokio_tungstenite::tungstenite::http::StatusCode;
use tokio_tungstenite::tungstenite::protocol::CloseFrame;
use tokio_tungstenite::tungstenite::Message;
use tokio_tungstenite::{accept_async, accept_hdr_async, WebSocketStream};

pub struct TestServer {
    listener: TcpListener,
}

pub struct ServerConnection {
    socket: WebSocketStream<TcpStream>,
}

impl TestServer {
    pub async fn start() -> Self {
        let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
        Self { listener }
    }

    pub fn url(&self) -> String {
        format!("ws://{}", self.listener.local_addr().unwrap())
    }

    pub async fn accept(&self) -> ServerConnection {
        let (stream, _) = self.listener.accept().await.unwrap();
        let socket = accept_async(stream).await.unwrap();
        let mut connection = ServerConnection { socket };
        assert_eq!(connection.next_message().await["type"], "hello");
        connection
    }

    pub async fn refuse_connection(&self, status: StatusCode) {
        let (stream, _) = self.listener.accept().await.unwrap();
        #[allow(clippy::result_large_err)]
        let refusal = move |_: &Request, _: Response| {
            let mut response = ErrorResponse::new(None);
            *response.status_mut() = status;
            Err(response)
        };
        assert!(accept_hdr_async(stream, refusal).await.is_err());
    }
}

impl ServerConnection {
    pub async fn list_clips_it_has(&mut self, own_clips: &[&str]) {
        let message = json!({ "type": "backlog", "ownClips": own_clips }).to_string();
        self.socket.send(Message::text(message)).await.unwrap();
    }

    pub async fn next_clip(&mut self) -> String {
        let message = self.next_message().await;
        assert_eq!(message["type"], "clip");
        message["content"].as_str().unwrap().to_owned()
    }

    pub async fn next_message(&mut self) -> Value {
        loop {
            if let Message::Text(frame) = self.socket.next().await.unwrap().unwrap() {
                return serde_json::from_str(&frame).unwrap();
            }
        }
    }

    pub async fn stay_quiet_but_answer_checks(mut self) {
        while let Some(Ok(_)) = self.socket.next().await {}
    }

    pub async fn close_with_code(mut self, code: u16) {
        let reason = CloseFrame {
            code: code.into(),
            reason: "".into(),
        };
        self.socket.close(Some(reason)).await.unwrap();
    }
}
