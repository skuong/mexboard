use std::path::{Path, PathBuf};

use mexboard_protocol::is_microsoft_store_version;

use crate::error::{CliError, CliResult};

pub fn mxb_path() -> CliResult<String> {
    path_that_stays_after_store_updates()
        .map_or_else(std::env::current_exe, Ok)
        .map(|path| path.display().to_string())
        .map_err(|error| CliError::internal(format!("Couldn't find mxb's own path: {error}")))
}

fn path_that_stays_after_store_updates() -> Option<PathBuf> {
    if !is_microsoft_store_version() {
        return None;
    }
    let local_app_data = std::env::var_os("LOCALAPPDATA")?;
    Some(store_command_path(Path::new(&local_app_data)))
}

fn store_command_path(local_app_data: &Path) -> PathBuf {
    local_app_data
        .join("Microsoft")
        .join("WindowsApps")
        .join("mxb.exe")
}
