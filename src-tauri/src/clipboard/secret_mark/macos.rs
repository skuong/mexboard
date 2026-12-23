use super::{includes_a_mark, MACOS_MARKS};
use objc2_app_kit::NSPasteboard;

pub fn clipboard_has_secret_mark() -> bool {
    let Some(types) = NSPasteboard::generalPasteboard().types() else {
        return false;
    };
    let names: Vec<String> = types.iter().map(|offered| offered.to_string()).collect();
    includes_a_mark(names.iter().map(String::as_str), MACOS_MARKS)
}
