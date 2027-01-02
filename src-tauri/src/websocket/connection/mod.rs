mod clip_arrival_ping;
mod clips_to_send;
mod connection_end;
mod live_connection;
mod open_socket;
mod retry_delay;
mod server_check;
mod status;
mod stay_connected;
mod sync_connection;
mod sync_timings;
mod syncing_app;

#[cfg(test)]
mod clip_delivery_tests;
#[cfg(test)]
mod reconnect_tests;
#[cfg(test)]
mod test_app;
#[cfg(test)]
mod test_server;

pub use open_socket::ServerAddress;
pub use status::ConnectionStatus;
pub use stay_connected::stay_connected;
pub use sync_connection::SyncConnection;
pub use sync_timings::SyncTimings;
pub use syncing_app::{SealedClip, SyncingApp};
