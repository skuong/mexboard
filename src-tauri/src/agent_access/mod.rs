pub mod activity;
pub mod commands;

use tauri::AppHandle;

const ALLOWED_FIELD: &str = "agentsAllowed";

pub fn is_allowed(app: &AppHandle) -> bool {
    crate::settings::is_saved_as_on(app, ALLOWED_FIELD)
}
