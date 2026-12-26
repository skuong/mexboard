//! The app's log, which `mxb logs` shows. Released builds keep one too, so a
//! problem can be looked into where it happened. People attach the log to bug
//! reports, so never log what was copied or which files a command names.

use tauri::plugin::TauriPlugin;
use tauri::Runtime;
use tauri_plugin_log::log::LevelFilter;

/// Mexboard's own code, as the log names it.
const APP_CRATE: &str = env!("CARGO_CRATE_NAME");

/// The log starts over at this size, so it never fills the disk.
const MAX_LOG_BYTES: u128 = 1024 * 1024;

pub fn plugin<R: Runtime>() -> TauriPlugin<R> {
    let log = tauri_plugin_log::Builder::new().max_file_size(MAX_LOG_BYTES);
    if cfg!(debug_assertions) {
        return log.level(LevelFilter::Debug).build();
    }
    // Only the libraries' problems are kept, because their everyday lines
    // name the addresses they connect to.
    log.level(LevelFilter::Warn)
        .level_for(APP_CRATE, LevelFilter::Info)
        .build()
}
