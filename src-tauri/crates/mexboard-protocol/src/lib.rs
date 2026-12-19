//! The language the Mexboard app and its clients speak over the control
//! socket: JSON-RPC 2.0, one message per line.
//!
//! Each method is a type that implements [`Method`], so the app and the
//! `mxb` CLI can't disagree about a method's name, parameters or result.

mod error_code;
pub mod methods;
mod rpc;
mod socket_address;

pub use error_code::ErrorCode;
pub use methods::Method;
pub use rpc::{ErrorDetails, Request, RequestId, Response, ResponseError};
pub use socket_address::{control_socket_address, ControlSocketAddress, SOCKET_ADDRESS_ENV};

/// Bumped when a change would break a client built for the previous version.
/// Adding a method or an optional field doesn't need a bump.
pub const PROTOCOL_VERSION: u32 = 1;

/// The longest message either side accepts, so a broken peer can't make the
/// other one read forever. Large enough for a screenshot as PNG in base64.
pub const MAX_MESSAGE_BYTES: usize = 64 * 1024 * 1024;
