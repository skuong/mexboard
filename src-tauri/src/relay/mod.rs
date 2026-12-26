//! Relay messages: sealed messages that go straight to the user's other
//! connected devices and are never stored, such as a phone working as a
//! presentation remote. The app's windows send and receive the message body;
//! this module seals it, opens it and drops replays. Must match the phone
//! app's relay code.

pub mod commands;
mod envelope;
mod receive_relay;
mod replay_guard;
mod send_relay;

pub use receive_relay::receive_relay;
pub use replay_guard::RelayReplayGuard;
pub use send_relay::send_relay;
