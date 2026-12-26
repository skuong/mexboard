//! Takes files straight from the phone on the same network. Must match the
//! phone app's DirectUploadApi.kt and direct-messages.ts.

mod answer_ask;
mod certificate;
mod listener;
mod local_addresses;
mod messages;
mod routes;
mod session;
mod transfer_saver;
mod window_card;

pub use answer_ask::answer_ask;
pub use messages::DirectAsk;

#[cfg(test)]
#[path = "direct_tests.rs"]
mod tests;
