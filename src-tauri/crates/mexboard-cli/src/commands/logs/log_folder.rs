use std::path::PathBuf;

use mexboard_protocol::methods::app::Status;
use mexboard_protocol::methods::Empty;

use crate::commands::Context;

/// The app's id, which names its folders.
const APP_IDENTIFIER: &str = "com.mexboard";

/// Where the app writes its log: the app says when it's running, otherwise
/// the folder Tauri uses on this system.
pub fn find(context: &Context) -> PathBuf {
    let from_app = context
        .connect_if_running()
        .and_then(|mut connection| connection.call::<Status>(&Empty::default()));
    match from_app {
        Ok(status) => PathBuf::from(status.paths.log_folder),
        Err(_) => default_log_folder(),
    }
}

#[cfg(target_os = "linux")]
fn default_log_folder() -> PathBuf {
    let data_home = std::env::var_os("XDG_DATA_HOME")
        .map(PathBuf::from)
        .unwrap_or_else(|| home().join(".local/share"));
    data_home.join(APP_IDENTIFIER).join("logs")
}

#[cfg(target_os = "macos")]
fn default_log_folder() -> PathBuf {
    home().join("Library/Logs").join(APP_IDENTIFIER)
}

#[cfg(target_os = "windows")]
fn default_log_folder() -> PathBuf {
    std::env::var_os("LOCALAPPDATA")
        .map(PathBuf::from)
        .unwrap_or_else(home)
        .join(APP_IDENTIFIER)
        .join("logs")
}

fn home() -> PathBuf {
    std::env::var_os("HOME")
        .or_else(|| std::env::var_os("USERPROFILE"))
        .map(PathBuf::from)
        .unwrap_or_default()
}
