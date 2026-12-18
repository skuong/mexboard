//! This computer's entry in the account's device list, which the phone app's
//! Devices tab shows with whether it is connected and holds the sync key.

pub mod register_this_device;
mod registration;

pub use register_this_device::*;
