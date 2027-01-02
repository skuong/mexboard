use crate::is_microsoft_store_version;

pub const DOWNLOADED_APP_IDENTIFIER: &str = "com.mexboard";
pub const MICROSOFT_STORE_APP_IDENTIFIER: &str = "com.mexboard.store";

pub fn app_identifier() -> &'static str {
    if is_microsoft_store_version() {
        MICROSOFT_STORE_APP_IDENTIFIER
    } else {
        DOWNLOADED_APP_IDENTIFIER
    }
}
