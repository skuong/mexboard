use futures_util::{SinkExt, StreamExt};
use tokio::sync::mpsc::Receiver;
use tokio::time::timeout;
use tokio_tungstenite::tungstenite::protocol::CloseFrame;
use tokio_tungstenite::tungstenite::{Bytes, Error, Message};

use super::clip_arrival_ping::{ping_with_clip_id, read_arrived_clip_id};
use super::clips_to_send::{ClipToSend, ClipsToSend};
use super::connection_end::ConnectionEnd;
use super::open_socket::Socket;
use super::server_check::ServerCheck;
use super::{SyncTimings, SyncingApp};
use crate::websocket::protocol::{clip_frame, hello_frame};

const DEVICE_REMOVED_CLOSE_CODE: u16 = 4001;

pub struct LiveConnection<'a, App> {
    pub app: &'a App,
    pub socket: Socket,
    pub messages_to_send: Receiver<String>,
    pub clips_to_send: &'a ClipsToSend,
    pub server_check: ServerCheck,
    pub timings: SyncTimings,
}

impl<App: SyncingApp> LiveConnection<'_, App> {
    pub async fn run_until_it_ends(mut self) -> ConnectionEnd {
        if let Err(end) = self.ask_for_missed_clips().await {
            return end;
        }
        loop {
            if let Err(end) = self.handle_next_event().await {
                return end;
            }
        }
    }

    async fn ask_for_missed_clips(&mut self) -> Result<(), ConnectionEnd> {
        self.clips_to_send.pause_until_server_lists_its_clips();
        let hello = hello_frame(self.app.newest_clip_time());
        self.send(Message::text(hello)).await
    }

    async fn handle_next_event(&mut self) -> Result<(), ConnectionEnd> {
        tokio::select! {
            biased;
            received = self.socket.next() => self.receive(received).await,
            () = self.server_check.wait_until_answer_is_overdue() => {
                Err(ConnectionEnd::lost("the server went silent"))
            }
            Some(message) = self.messages_to_send.recv() => self.send(Message::text(message)).await,
            clip = self.clips_to_send.next_waiting_clip() => self.send_clip(clip).await,
            () = self.server_check.wait_for_next_check() => self.check_server().await,
        }
    }

    async fn receive(
        &mut self,
        received: Option<Result<Message, Error>>,
    ) -> Result<(), ConnectionEnd> {
        let message = received
            .ok_or_else(|| ConnectionEnd::lost("the connection ended"))?
            .map_err(ConnectionEnd::lost)?;
        self.server_check.server_answered();
        match message {
            Message::Text(text) => self.app.handle_server_message(&text).await,
            Message::Pong(answer) => self.remove_clips_that_arrived(&answer),
            Message::Close(close_frame) => return Err(why_server_closed(close_frame)),
            _ => {}
        }
        Ok(())
    }

    fn remove_clips_that_arrived(&self, answer: &Bytes) {
        if let Some(clip_id) = read_arrived_clip_id(answer) {
            self.clips_to_send.remove_sent_up_to(clip_id);
        }
    }

    async fn send_clip(&mut self, clip: ClipToSend) -> Result<(), ConnectionEnd> {
        let sealed_clip = match self.app.seal_clip(&clip.text) {
            Ok(sealed_clip) => sealed_clip,
            Err(reason) => {
                log::debug!("Did not share copied text: {reason}");
                self.clips_to_send.remove(clip.id);
                return Ok(());
            }
        };
        let message = clip_frame(&sealed_clip.content, sealed_clip.is_encrypted);
        self.clips_to_send.mark_sent(clip.id, sealed_clip.content);
        self.send(Message::text(message)).await?;
        self.ask_whether_clip_arrived(clip.id).await
    }

    async fn check_server(&mut self) -> Result<(), ConnectionEnd> {
        self.send(Message::Ping(Bytes::new())).await?;
        self.server_check.expect_an_answer();
        Ok(())
    }

    async fn ask_whether_clip_arrived(&mut self, clip_id: u64) -> Result<(), ConnectionEnd> {
        self.send(ping_with_clip_id(clip_id)).await?;
        self.server_check.expect_an_answer();
        Ok(())
    }

    async fn send(&mut self, message: Message) -> Result<(), ConnectionEnd> {
        timeout(self.timings.max_wait_for_answer, self.socket.send(message))
            .await
            .map_err(|_| ConnectionEnd::lost("a message couldn't leave this computer"))?
            .map_err(ConnectionEnd::lost)
    }
}

fn why_server_closed(close_frame: Option<CloseFrame>) -> ConnectionEnd {
    match close_frame.map(|frame| u16::from(frame.code)) {
        Some(DEVICE_REMOVED_CLOSE_CODE) => ConnectionEnd::SignInEnded,
        Some(code) => ConnectionEnd::lost(format!("the server closed it with code {code}")),
        None => ConnectionEnd::lost("the server closed it"),
    }
}
