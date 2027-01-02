use tokio::time::timeout;
use tokio_tungstenite::tungstenite::http::StatusCode;

use super::test_app::{TestApp, QUICK_TIMINGS};
use super::test_server::TestServer;
use super::ConnectionStatus::{Connected, Connecting, Reconnecting, SignInEnded};

const DEVICE_REMOVED: u16 = 4001;
const SERVER_RESTARTS: u16 = 1012;

#[tokio::test]
async fn sync_comes_back_after_the_server_restarts() {
    let (server, app) = (TestServer::start().await, TestApp::default());
    app.turn_sync_on(&server);

    let first_connection = server.accept().await;
    first_connection.close_with_code(SERVER_RESTARTS).await;
    let _second_connection = server.accept().await;

    let expected_statuses = [Connecting, Connected, Reconnecting, Connected];
    assert_eq!(app.shown_statuses(), expected_statuses);
    assert_eq!(app.file_transfer_starts(), 2);
}

#[tokio::test]
async fn sync_comes_back_after_the_network_cuts_the_connection() {
    let (server, app) = (TestServer::start().await, TestApp::default());
    app.turn_sync_on(&server);

    let first_connection = server.accept().await;
    drop(first_connection);
    let _second_connection = server.accept().await;

    assert_eq!(app.status(), Connected);
}

#[tokio::test]
async fn a_server_that_goes_silent_is_noticed_as_after_sleep_or_a_vpn_change() {
    let (server, app) = (TestServer::start().await, TestApp::default());
    app.turn_sync_on(&server);

    let _silent_connection = server.accept().await;
    let _second_connection = server.accept().await;

    let expected_statuses = [Connecting, Connected, Reconnecting, Connected];
    assert_eq!(app.shown_statuses(), expected_statuses);
}

#[tokio::test]
async fn a_quiet_connection_stays_open() {
    let (server, app) = (TestServer::start().await, TestApp::default());
    app.turn_sync_on(&server);

    let connection = server.accept().await;
    let several_checks = QUICK_TIMINGS.max_wait_for_answer * 4;
    let ended = timeout(several_checks, connection.stay_quiet_but_answer_checks()).await;

    assert!(ended.is_err());
    assert_eq!(app.shown_statuses(), [Connecting, Connected]);
}

#[tokio::test]
async fn a_server_with_trouble_is_tried_again() {
    let (server, app) = (TestServer::start().await, TestApp::default());
    app.turn_sync_on(&server);

    server
        .refuse_connection(StatusCode::SERVICE_UNAVAILABLE)
        .await;
    server
        .refuse_connection(StatusCode::TOO_MANY_REQUESTS)
        .await;
    let _connection = server.accept().await;

    assert_eq!(app.status(), Connected);
}

#[tokio::test]
async fn sync_stays_off_when_the_sign_in_is_refused() {
    let (server, app) = (TestServer::start().await, TestApp::default());
    let sync = app.turn_sync_on(&server);

    server.refuse_connection(StatusCode::UNAUTHORIZED).await;
    sync.await.unwrap();

    assert_eq!(app.shown_statuses(), [Connecting, SignInEnded]);
}

#[tokio::test]
async fn sync_stays_off_when_this_computer_was_removed() {
    let (server, app) = (TestServer::start().await, TestApp::default());
    let sync = app.turn_sync_on(&server);

    let connection = server.accept().await;
    connection.close_with_code(DEVICE_REMOVED).await;
    sync.await.unwrap();

    assert_eq!(app.status(), SignInEnded);
}
