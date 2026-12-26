//! People attach this log to bug reports, so never log what was copied or
//! which files were sent.

use tauri::plugin::TauriPlugin;
use tauri::Runtime;
use tauri_plugin_log::log::LevelFilter;

const MEXBOARD_CRATE: &str = env!("CARGO_CRATE_NAME");
const MAX_LOG_BYTES: u128 = 1024 * 1024;

pub fn plugin<R: Runtime>() -> TauriPlugin<R> {
    let (mexboard_level, library_level) = if cfg!(debug_assertions) {
        (LevelFilter::Debug, LevelFilter::Debug)
    } else {
        (LevelFilter::Info, LevelFilter::Warn)
    };
    tauri_plugin_log::Builder::new()
        .max_file_size(MAX_LOG_BYTES)
        .level(library_level)
        .level_for(MEXBOARD_CRATE, mexboard_level)
        .build()
}
