use windows_sys::Win32::System::DataExchange::GetClipboardSequenceNumber;

/// Windows numbers every change of the clipboard's content.
pub struct ClipboardChangeSignal;

impl ClipboardChangeSignal {
    pub fn start() -> Self {
        Self
    }

    /// `None` when this session can't see the number (Windows returns 0),
    /// so the clipboard has to be read every time.
    pub fn change_number(&self) -> Option<u64> {
        // SAFETY: takes no arguments and only reads a number the system keeps.
        match unsafe { GetClipboardSequenceNumber() } {
            0 => None,
            number => Some(u64::from(number)),
        }
    }
}
