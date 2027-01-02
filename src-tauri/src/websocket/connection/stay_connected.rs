use tokio::time::{sleep, Instant};

use super::connection_end::ConnectionEnd;
use super::live_connection::LiveConnection;
use super::open_socket::{open_socket, ServerAddress};
use super::retry_delay::RetryDelay;
use super::server_check::ServerCheck;
use super::{ConnectionStatus, SyncConnection, SyncTimings, SyncingApp};

pub async fn stay_connected(
    app: &impl SyncingApp,
    connection: &SyncConnection,
    server: &ServerAddress,
    timings: SyncTimings,
) {
    let mut retry_delay = RetryDelay::new(timings);
    close_connection(app, connection, ConnectionStatus::Connecting);

    loop {
        let attempt_started_at = Instant::now();
        match connect_until_it_ends(app, connection, server, timings).await {
            ConnectionEnd::SignInEnded => return stop_syncing(app, connection),
            ConnectionEnd::Lost { reason } => show_reconnecting(app, connection, &reason),
        }
        if attempt_started_at.elapsed() >= timings.stable_connection_time {
            retry_delay.reset();
        }
        sleep(retry_delay.next()).await;
    }
}

async fn connect_until_it_ends(
    app: &impl SyncingApp,
    connection: &SyncConnection,
    server: &ServerAddress,
    timings: SyncTimings,
) -> ConnectionEnd {
    app.prepare_encryption().await;
    let socket = match open_socket(server).await {
        Ok(socket) => socket,
        Err(end) => return end,
    };

    let live_connection = LiveConnection {
        app,
        socket,
        messages_to_send: connection.open(),
        clips_to_send: &connection.clips_to_send,
        server_check: ServerCheck::new(timings),
        timings,
    };
    app.show_status(ConnectionStatus::Connected);
    app.start_file_transfers();
    live_connection.run_until_it_ends().await
}

fn stop_syncing(app: &impl SyncingApp, connection: &SyncConnection) {
    log::warn!("Sync stopped: the server no longer accepts this sign-in");
    connection.clips_to_send.clear();
    close_connection(app, connection, ConnectionStatus::SignInEnded);
}

fn show_reconnecting(app: &impl SyncingApp, connection: &SyncConnection, reason: &str) {
    let is_first_failure = connection.status() != ConnectionStatus::Reconnecting;
    if is_first_failure {
        log::info!("Reconnecting to sync: {reason}");
    }
    close_connection(app, connection, ConnectionStatus::Reconnecting);
}

fn close_connection(app: &impl SyncingApp, connection: &SyncConnection, status: ConnectionStatus) {
    connection.close(status);
    app.show_status(status);
}
