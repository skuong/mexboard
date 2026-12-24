//! Wayland lists the offered types through data-control, the same protocol
//! that watches for copies. X11 answers a TARGETS request.

mod x11_targets;

use super::{includes_a_mark, LINUX_MARKS};
use wl_clipboard_rs::paste::{get_mime_types, ClipboardType, Error, Seat};

pub fn clipboard_has_secret_mark() -> bool {
    let offered_types = if std::env::var_os("WAYLAND_DISPLAY").is_some() {
        wayland_offered_types()
    } else {
        x11_targets::offered_types()
    };
    match offered_types {
        Ok(types) => includes_a_mark(types.iter().map(String::as_str), LINUX_MARKS),
        Err(error) => {
            log::debug!("Couldn't list the clipboard's types to look for a password mark: {error}");
            false
        }
    }
}

fn wayland_offered_types() -> Result<Vec<String>, String> {
    match get_mime_types(ClipboardType::Regular, Seat::Unspecified) {
        Ok(types) => Ok(types.into_iter().collect()),
        Err(Error::ClipboardEmpty | Error::NoSeats) => Ok(Vec::new()),
        Err(error) => Err(error.to_string()),
    }
}
