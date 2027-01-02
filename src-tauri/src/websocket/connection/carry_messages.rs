use std::convert::Infallible;
use std::future::pending;

use futures_util::{SinkExt, StreamExt};
use tokio::sync::mpsc::Receiver;
use tokio::time::{interval_at, sleep_until, timeout, Instant, MissedTickBehavior};
use tokio_tungstenite::tungstenite::protocol::CloseFrame;
use tokio_tungstenite::tungstenite::{Bytes, Error, Message};

use super::connection_end::ConnectionEnd;
use super::open_socket::Socket;
use super::unsent_clips::{UnsentClip, UnsentClips};
use super::{SyncDevice, SyncTimings};
use crate::websocket::protocol::{clip_frame, hello_frame};

const DEVICE_REMOVED_CLOSE_CODE: u16 = 4001;

pub struct OpenConnection<'a, Device> {
    pub socket: Socket,
    pub device: &'a Device,
    pub unsent_clips: &'a UnsentClips,
    pub timings: SyncTimings,
    pub answer_due_at: Option<Instant>,
}

impl<Device: SyncDevice> OpenConnection<'_, Device> {
    pub async fn carry_messages(
        mut self,
        mut frames_to_send: Receiver<String>,
    ) -> Result<Infallible, ConnectionEnd> {
        self.unsent_clips.wait_for_server_backlog();
        self.send(Message::text(hello_frame(self.device.newest_clip_at())))
            .await?;
        let check_every = self.timings.check_every;
        let mut checks = interval_at(Instant::now() + check_every, check_every);
        checks.set_missed_tick_behavior(MissedTickBehavior::Delay);

        loop {
            tokio::select! {
                biased;
                message = self.socket.next() => self.receive(message).await?,
                () = wait_until(self.answer_due_at) => {
                    return Err(ConnectionEnd::Lost("the server went silent".into()));
                }
                Some(frame) = frames_to_send.recv() => self.send(Message::text(frame)).await?,
                clip = self.unsent_clips.next_to_send() => self.send_clip(clip).await?,
                _ = checks.tick() => self.ask_for_answer(Bytes::new()).await?,
            }
        }
    }

    async fn receive(
        &mut self,
        message: Option<Result<Message, Error>>,
    ) -> Result<(), ConnectionEnd> {
        let message = message
            .ok_or_else(|| ConnectionEnd::Lost("the connection ended".into()))?
            .map_err(|error| ConnectionEnd::Lost(error.to_string()))?;
        self.answer_due_at = None;
        match message {
            Message::Text(frame) => self.device.receive_frame(&frame).await,
            Message::Pong(answer) => {
                if let Ok(clip_number) = answer.as_ref().try_into() {
                    self.unsent_clips
                        .confirm_arrived_up_to(u64::from_be_bytes(clip_number));
                }
            }
            Message::Close(reason) => return Err(end_from_close(reason)),
            _ => {}
        }
        Ok(())
    }

    async fn send_clip(&mut self, clip: UnsentClip) -> Result<(), ConnectionEnd> {
        let outgoing = match self.device.seal_for_sending(&clip.text) {
            Ok(outgoing) => outgoing,
            Err(reason) => {
                log::debug!("Did not share copied text: {reason}");
                self.unsent_clips.forget(clip.number);
                return Ok(());
            }
        };
        let frame = clip_frame(&outgoing.content, outgoing.is_encrypted);
        self.unsent_clips.mark_sent(clip.number, outgoing.content);
        self.send(Message::text(frame)).await?;
        let question = clip.number.to_be_bytes().to_vec();
        self.ask_for_answer(question.into()).await
    }

    async fn ask_for_answer(&mut self, question: Bytes) -> Result<(), ConnectionEnd> {
        self.send(Message::Ping(question)).await?;
        self.answer_due_at
            .get_or_insert(Instant::now() + self.timings.longest_silence);
        Ok(())
    }

    async fn send(&mut self, message: Message) -> Result<(), ConnectionEnd> {
        match timeout(self.timings.longest_silence, self.socket.send(message)).await {
            Ok(sent) => sent.map_err(|error| ConnectionEnd::Lost(error.to_string())),
            Err(_) => Err(ConnectionEnd::Lost(
                "a message couldn't leave this computer".into(),
            )),
        }
    }
}

async fn wait_until(moment: Option<Instant>) {
    match moment {
        Some(moment) => sleep_until(moment).await,
        None => pending().await,
    }
}

fn end_from_close(reason: Option<CloseFrame>) -> ConnectionEnd {
    match reason {
        Some(frame) if u16::from(frame.code) == DEVICE_REMOVED_CLOSE_CODE => {
            ConnectionEnd::SignInEnded
        }
        Some(frame) => ConnectionEnd::Lost(format!("the server closed it ({})", frame.code)),
        None => ConnectionEnd::Lost("the server closed it".into()),
    }
}
