//! Sending files to the user's chosen devices. Files are sealed in chunks on
//! the sending device, each with its own key; the keys travel in a manifest
//! sealed with the sync key. The server only stores sealed bytes, in R2.

mod api;
mod api_routes;
mod auto_download_setting;
mod chunk_cipher;
mod chunk_compression;
pub mod commands;
mod compression_policy;
mod describe_error;
pub mod direct;
mod download_file;
mod file_sealer;
mod files_to_send;
mod handle_file_message;
mod handle_offer;
mod limits;
mod manifest;
mod mime_type;
mod open_offer;
mod partial_path;
mod protocol;
mod publish;
mod receive_files;
mod received_chunk;
mod recipient_devices;
pub(crate) mod safe_file_name;
mod sealed_transfer;
mod send_directly;
mod send_files;
mod send_requests;
mod state;
mod transfer_id;
mod upload_files;
mod views;

pub use direct::OpenOffers;
pub use files_to_send::files_to_send;
pub use handle_file_message::{handle_file_message, FileMessage};
pub use send_requests::{request_send, SendRequests};
pub use state::FileTransfersState;
