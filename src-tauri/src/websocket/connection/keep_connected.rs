use tokio::time::{sleep, Instant};

use super::carry_messages::OpenConnection;
use super::connection_end::ConnectionEnd;
use super::open_socket::{open_socket, SocketAddress};
use super::retry_waits::RetryWaits;
use super::{ConnectionStatus, SyncDevice, SyncLink, SyncTimings};

pub async fn keep_connected(
    device: &impl SyncDevice,
    link: &SyncLink,
    address: &SocketAddress,
    timings: SyncTimings,
) {
    let mut retry_waits = RetryWaits::new(timings);
    show_closed(device, link, ConnectionStatus::Connecting);
    loop {
        let started_at = Instant::now();
        let end = connect_once(device, link, address, timings).await;
        if end == ConnectionEnd::SignInEnded {
            log::warn!("Sync stopped: {end}");
            link.unsent_clips.forget_all();
            return show_closed(device, link, ConnectionStatus::SignInEnded);
        }
        show_closed(device, link, ConnectionStatus::Reconnecting);
        if started_at.elapsed() >= timings.steady_after {
            retry_waits.start_over();
        }
        let level = if retry_waits.is_first() {
            log::Level::Info
        } else {
            log::Level::Debug
        };
        let wait = retry_waits.next_wait();
        log::log!(
            level,
            "No connection to sync ({end}). Trying again in {wait:.1?}"
        );
        sleep(wait).await;
    }
}

async fn connect_once(
    device: &impl SyncDevice,
    link: &SyncLink,
    address: &SocketAddress,
    timings: SyncTimings,
) -> ConnectionEnd {
    device.prepare_to_connect().await;
    let socket = match open_socket(address).await {
        Ok(socket) => socket,
        Err(end) => return end,
    };
    let connection = OpenConnection {
        socket,
        device,
        unsent_clips: &link.unsent_clips,
        timings,
        answer_due_at: None,
    };
    let frames_to_send = link.open();
    device.show_status(ConnectionStatus::Connected);
    device.start_work_that_needs_sync();
    let Err(end) = connection.carry_messages(frames_to_send).await;
    end
}

fn show_closed(device: &impl SyncDevice, link: &SyncLink, status: ConnectionStatus) {
    link.close(status);
    device.show_status(status);
}
