use std::sync::{Arc, Mutex};
use std::time::Duration;

use serde_json::Value;
use tokio::task::JoinHandle;
use tokio::time::timeout;
use tokio_tungstenite::tungstenite::http::StatusCode;

use super::test_server::TestServer;
use super::ConnectionStatus::{self, Connected, Connecting, Reconnecting, SignInEnded};
use super::{keep_connected, OutgoingClip, SocketAddress, SyncDevice, SyncLink, SyncTimings};

const QUICK: SyncTimings = SyncTimings {
    first_wait: Duration::from_millis(20),
    longest_wait: Duration::from_millis(80),
    steady_after: Duration::from_secs(5),
    check_every: Duration::from_millis(50),
    longest_silence: Duration::from_millis(400),
};
const DEVICE_REMOVED: u16 = 4001;
const SERVER_RESTARTS: u16 = 1012;

#[derive(Clone, Default)]
struct TestComputer {
    link: Arc<SyncLink>,
    shown: Arc<Mutex<Vec<ConnectionStatus>>>,
    started_work: Arc<Mutex<u32>>,
}

impl SyncDevice for TestComputer {
    async fn prepare_to_connect(&self) {}

    fn newest_clip_at(&self) -> i64 {
        0
    }

    fn start_work_that_needs_sync(&self) {
        *self.started_work.lock().unwrap() += 1;
    }

    async fn receive_frame(&self, frame: &str) {
        let frame: Value = serde_json::from_str(frame).unwrap();
        let own_clips: Vec<String> = serde_json::from_value(frame["ownClips"].clone()).unwrap();
        self.link.unsent_clips.send_all_but(&own_clips);
    }

    fn seal_for_sending(&self, text: &str) -> Result<OutgoingClip, String> {
        Ok(OutgoingClip {
            content: format!("sealed {text}"),
            is_encrypted: true,
        })
    }

    fn show_status(&self, status: ConnectionStatus) {
        self.shown.lock().unwrap().push(status);
    }
}

impl TestComputer {
    fn turn_sync_on(&self, server: &TestServer) -> JoinHandle<()> {
        let computer = self.clone();
        let address = SocketAddress {
            server_url: server.url(),
            bearer_token: "token".into(),
            device_id: "laptop".into(),
        };
        tokio::spawn(async move {
            keep_connected(&computer, &computer.link, &address, QUICK).await;
        })
    }

    fn copy(&self, text: &str) {
        self.link.unsent_clips.hold(text.into());
    }

    fn shown(&self) -> Vec<ConnectionStatus> {
        self.shown.lock().unwrap().clone()
    }
}

#[tokio::test]
async fn sync_comes_back_after_the_server_restarts() {
    let (server, computer) = (TestServer::start().await, TestComputer::default());
    computer.turn_sync_on(&server);

    server.accept().await.close(SERVER_RESTARTS).await;
    let _second = server.accept().await;

    assert_eq!(
        computer.shown(),
        [Connecting, Connected, Reconnecting, Connected]
    );
    assert_eq!(*computer.started_work.lock().unwrap(), 2);
}

#[tokio::test]
async fn sync_comes_back_after_the_network_cuts_the_connection() {
    let (server, computer) = (TestServer::start().await, TestComputer::default());
    computer.turn_sync_on(&server);

    drop(server.accept().await);
    let _second = server.accept().await;

    assert_eq!(computer.link.status(), Connected);
}

#[tokio::test]
async fn a_server_that_goes_silent_is_noticed_as_after_sleep_or_a_vpn_change() {
    let (server, computer) = (TestServer::start().await, TestComputer::default());
    computer.turn_sync_on(&server);

    let _silent = server.accept().await;
    let _second = server.accept().await;

    assert!(computer.shown().contains(&Reconnecting));
    assert_eq!(computer.link.status(), Connected);
}

#[tokio::test]
async fn a_quiet_connection_stays_open() {
    let (server, computer) = (TestServer::start().await, TestComputer::default());
    computer.turn_sync_on(&server);

    let quiet = server.accept().await.answer_checks_until_it_ends();
    let ended = timeout(QUICK.longest_silence * 4, quiet).await;

    assert!(ended.is_err());
    assert_eq!(computer.shown(), [Connecting, Connected]);
}

#[tokio::test]
async fn a_server_with_trouble_is_tried_again() {
    let (server, computer) = (TestServer::start().await, TestComputer::default());
    computer.turn_sync_on(&server);

    server.refuse(StatusCode::SERVICE_UNAVAILABLE).await;
    server.refuse(StatusCode::TOO_MANY_REQUESTS).await;
    let _third = server.accept().await;

    assert_eq!(computer.link.status(), Connected);
}

#[tokio::test]
async fn sync_stays_off_when_the_sign_in_is_refused() {
    let (server, computer) = (TestServer::start().await, TestComputer::default());
    let sync = computer.turn_sync_on(&server);

    server.refuse(StatusCode::UNAUTHORIZED).await;
    sync.await.unwrap();

    assert_eq!(computer.shown(), [Connecting, SignInEnded]);
}

#[tokio::test]
async fn sync_stays_off_when_this_computer_was_removed() {
    let (server, computer) = (TestServer::start().await, TestComputer::default());
    let sync = computer.turn_sync_on(&server);

    server.accept().await.close(DEVICE_REMOVED).await;
    sync.await.unwrap();

    assert_eq!(computer.link.status(), SignInEnded);
}

#[tokio::test]
async fn clips_copied_without_a_connection_are_sent_in_order_once_it_is_back() {
    let (server, computer) = (TestServer::start().await, TestComputer::default());
    computer.turn_sync_on(&server);
    server.refuse(StatusCode::SERVICE_UNAVAILABLE).await;

    computer.copy("first");
    computer.copy("second");
    let mut connection = server.accept().await;
    connection.send_backlog(&[]).await;

    assert_eq!(connection.next_clip().await, "sealed first");
    assert_eq!(connection.next_clip().await, "sealed second");
}

#[tokio::test]
async fn only_clips_that_never_reached_the_server_are_sent_again() {
    let (server, computer) = (TestServer::start().await, TestComputer::default());
    computer.turn_sync_on(&server);
    let mut dying = server.accept().await;
    dying.send_backlog(&[]).await;
    computer.copy("arrived");
    computer.copy("lost");

    let mut connection = server.accept().await;
    connection.send_backlog(&["sealed arrived"]).await;

    assert_eq!(connection.next_clip().await, "sealed lost");
}
