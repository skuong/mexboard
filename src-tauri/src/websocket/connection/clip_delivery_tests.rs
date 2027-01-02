use tokio_tungstenite::tungstenite::http::StatusCode;

use super::clips_to_send::{ClipsToSend, MAX_CLIPS};
use super::test_app::TestApp;
use super::test_server::TestServer;

#[tokio::test]
async fn clips_copied_without_a_connection_are_sent_in_order_once_it_is_back() {
    let (server, app) = (TestServer::start().await, TestApp::default());
    app.turn_sync_on(&server);
    server
        .refuse_connection(StatusCode::SERVICE_UNAVAILABLE)
        .await;

    app.copy("first");
    app.copy("second");
    let mut connection = server.accept().await;
    connection.list_clips_it_has(&[]).await;

    assert_eq!(connection.next_clip().await, "sealed first");
    assert_eq!(connection.next_clip().await, "sealed second");
}

#[tokio::test]
async fn only_clips_that_never_reached_the_server_are_sent_again() {
    let (server, app) = (TestServer::start().await, TestApp::default());
    app.turn_sync_on(&server);
    let mut silent_connection = server.accept().await;
    silent_connection.list_clips_it_has(&[]).await;
    app.copy("arrived");
    app.copy("lost");

    let mut next_connection = server.accept().await;
    next_connection.list_clips_it_has(&["sealed arrived"]).await;

    assert_eq!(next_connection.next_clip().await, "sealed lost");
}

#[test]
fn a_clip_is_kept_until_the_server_confirms_it() {
    let clips_to_send = ClipsToSend::default();
    clips_to_send.add("confirmed".into());
    clips_to_send.add("unconfirmed".into());
    clips_to_send.mark_sent(1, "sealed confirmed".into());
    clips_to_send.mark_sent(2, "sealed unconfirmed".into());

    clips_to_send.remove_sent_up_to(1);

    assert_eq!(clips_to_send.texts(), ["unconfirmed"]);
}

#[test]
fn a_long_time_without_a_connection_keeps_the_newest_clips() {
    let clips_to_send = ClipsToSend::default();
    for number in 1..=MAX_CLIPS + 1 {
        clips_to_send.add(format!("clip {number}"));
    }

    let kept_texts = clips_to_send.texts();

    assert_eq!(kept_texts.len(), MAX_CLIPS);
    assert_eq!(kept_texts[0], "clip 2");
}
