use std::path::PathBuf;

use mexboard_protocol::app_identifier;

#[cfg(target_os = "linux")]
pub fn data_folder() -> PathBuf {
    folder_from("XDG_DATA_HOME", ".local/share").join(app_identifier())
}

#[cfg(target_os = "macos")]
pub fn data_folder() -> PathBuf {
    home()
        .join("Library/Application Support")
        .join(app_identifier())
}

#[cfg(target_os = "windows")]
pub fn data_folder() -> PathBuf {
    folder_from("APPDATA", "AppData/Roaming").join(app_identifier())
}

#[cfg(target_os = "linux")]
pub fn log_folder() -> PathBuf {
    data_folder().join("logs")
}

#[cfg(target_os = "macos")]
pub fn log_folder() -> PathBuf {
    home().join("Library/Logs").join(app_identifier())
}

#[cfg(target_os = "windows")]
pub fn log_folder() -> PathBuf {
    folder_from("LOCALAPPDATA", "AppData/Local")
        .join(app_identifier())
        .join("logs")
}

#[cfg(not(target_os = "macos"))]
fn folder_from(variable: &str, default_inside_home: &str) -> PathBuf {
    std::env::var_os(variable)
        .filter(|folder| !folder.is_empty())
        .map_or_else(|| home().join(default_inside_home), PathBuf::from)
}

fn home() -> PathBuf {
    std::env::var_os("HOME")
        .or_else(|| std::env::var_os("USERPROFILE"))
        .map(PathBuf::from)
        .unwrap_or_default()
}
