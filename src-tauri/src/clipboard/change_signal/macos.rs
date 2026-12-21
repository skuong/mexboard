use objc2_app_kit::NSPasteboard;

pub struct ClipboardChangeSignal;

impl ClipboardChangeSignal {
    pub fn start() -> Self {
        Self
    }

    pub fn change_number(&self) -> Option<u64> {
        let change_count = NSPasteboard::generalPasteboard().changeCount();
        u64::try_from(change_count).ok()
    }
}
