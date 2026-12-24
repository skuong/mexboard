//! Windows apps mark a copy with registered clipboard formats. The first two
//! say "don't record this" by being there at all. The last two hold a number,
//! and 0 means "keep it out of history" or "don't send it to other devices";
//! clipboard managers such as CopyQ skip copies with either.

use std::iter::once;
use std::ptr::null_mut;
use std::thread::sleep;
use std::time::Duration;

use windows_sys::Win32::System::DataExchange::{
    CloseClipboard, GetClipboardData, IsClipboardFormatAvailable, OpenClipboard,
    RegisterClipboardFormatW,
};
use windows_sys::Win32::System::Memory::{GlobalLock, GlobalSize, GlobalUnlock};

const PRESENCE_MARKS: [&str; 2] = [
    "ExcludeClipboardContentFromMonitorProcessing",
    "Clipboard Viewer Ignore",
];
const ZERO_VALUE_MARKS: [&str; 2] = ["CanIncludeInClipboardHistory", "CanUploadToCloudClipboard"];

/// The copying app may still hold the clipboard open for a moment.
const OPEN_ATTEMPTS: u32 = 3;
const OPEN_RETRY_DELAY: Duration = Duration::from_millis(10);

pub fn clipboard_has_secret_mark() -> bool {
    PRESENCE_MARKS.into_iter().any(is_offered) || ZERO_VALUE_MARKS.into_iter().any(holds_zero)
}

fn format_id(name: &str) -> Option<u32> {
    let wide_name: Vec<u16> = name.encode_utf16().chain(once(0)).collect();
    // SAFETY: `wide_name` is a NUL-terminated UTF-16 string that outlives the call.
    let id = unsafe { RegisterClipboardFormatW(wide_name.as_ptr()) };
    (id != 0).then_some(id)
}

fn is_offered(name: &str) -> bool {
    // SAFETY: checking for a format doesn't need the clipboard open.
    format_id(name).is_some_and(|id| unsafe { IsClipboardFormatAvailable(id) } != 0)
}

fn holds_zero(name: &str) -> bool {
    match format_id(name) {
        Some(id) if is_offered(name) => read_number(id) == Some(0),
        _ => false,
    }
}

/// Reads a format that holds one 32-bit number.
fn read_number(format: u32) -> Option<u32> {
    if !open_clipboard() {
        return None;
    }
    // SAFETY: the clipboard is open until `CloseClipboard`, and the handle
    // is only read while it's locked and holds at least four bytes.
    let number = unsafe {
        let handle = GetClipboardData(format);
        let bytes = GlobalLock(handle) as *const u8;
        let number = (!bytes.is_null() && GlobalSize(handle) >= 4)
            .then(|| u32::from_ne_bytes(std::ptr::read_unaligned(bytes as *const [u8; 4])));
        if !bytes.is_null() {
            GlobalUnlock(handle);
        }
        CloseClipboard();
        number
    };
    number
}

fn open_clipboard() -> bool {
    for attempt in 1..=OPEN_ATTEMPTS {
        // SAFETY: a null window opens the clipboard for this thread.
        if unsafe { OpenClipboard(null_mut()) } != 0 {
            return true;
        }
        if attempt < OPEN_ATTEMPTS {
            sleep(OPEN_RETRY_DELAY);
        }
    }
    false
}
