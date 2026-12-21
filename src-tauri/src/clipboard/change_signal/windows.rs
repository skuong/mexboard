use windows_sys::Win32::System::DataExchange::GetClipboardSequenceNumber;

const SEQUENCE_NUMBER_UNAVAILABLE: u32 = 0;

pub struct ClipboardChangeSignal;

impl ClipboardChangeSignal {
    pub fn start() -> Self {
        Self
    }

    pub fn change_number(&self) -> Option<u64> {
        // SAFETY: takes no arguments and only reads a number the system keeps.
        match unsafe { GetClipboardSequenceNumber() } {
            SEQUENCE_NUMBER_UNAVAILABLE => None,
            number => Some(u64::from(number)),
        }
    }
}
