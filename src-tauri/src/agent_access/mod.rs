//! Whether AI agents may use Mexboard through `mxb mcp`, and what they did.
//!
//! Agents stay off until the user turns on "Let agents use Mexboard" in
//! Settings. The switch lives only in the window, not in the settings
//! registry, so an agent can't turn itself on.

pub mod activity;
pub mod commands;

use tauri::AppHandle;
use tauri_plugin_store::StoreExt;

/// The settings file field the window's switch writes.
const ALLOWED_FIELD: &str = "agentsAllowed";

pub fn is_allowed(app: &AppHandle) -> bool {
    app.store(crate::settings::file_name())
        .ok()
        .and_then(|store| store.get(ALLOWED_FIELD))
        .and_then(|value| value.as_bool())
        .unwrap_or(false)
}
