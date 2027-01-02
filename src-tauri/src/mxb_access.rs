use mexboard_protocol::MXB_ALLOWED_FIELD;
use tauri::AppHandle;

pub fn is_allowed(app: &AppHandle) -> bool {
    crate::settings::is_saved_as_on(app, MXB_ALLOWED_FIELD)
}
