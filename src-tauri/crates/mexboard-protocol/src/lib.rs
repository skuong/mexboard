mod error_code;
pub mod methods;
mod mxb_access;
mod rpc;
mod socket_address;

pub use error_code::ErrorCode;
pub use methods::Method;
pub use mxb_access::{mxb_turned_off, MXB_ALLOWED_FIELD};
pub use rpc::{ErrorDetails, Request, RequestId, Response, ResponseError};
pub use socket_address::{control_socket_address, ControlSocketAddress, SOCKET_ADDRESS_ENV};

pub const PROTOCOL_VERSION: u32 = 1;

pub const MAX_MESSAGE_BYTES: usize = 64 * 1024 * 1024;
