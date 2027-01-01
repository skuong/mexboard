use std::path::PathBuf;

use tauri::{AppHandle, Manager};

use super::file_name::safe_file_name;

pub(crate) fn drawings_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|error| error.to_string())?
        .join("drawings");
    std::fs::create_dir_all(&dir).map_err(|error| error.to_string())?;
    Ok(dir)
}

fn thumbnails_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = drawings_dir(app)?.join(".thumbnails");
    std::fs::create_dir_all(&dir).map_err(|error| error.to_string())?;
    Ok(dir)
}

pub(crate) fn thumbnail_path(app: &AppHandle, file_name: &str) -> Result<PathBuf, String> {
    let file_name = safe_file_name(file_name)?;
    Ok(thumbnails_dir(app)?.join(format!("{file_name}.png")))
}
