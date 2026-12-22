use std::path::PathBuf;

use tauri::{AppHandle, Manager, Runtime};

/// The program that desktop entries and file manager menus should start.
/// From an AppImage, that's the AppImage itself: the running binary sits in
/// a mount that changes every time Mexboard starts.
pub fn launcher_path<R: Runtime>(app: &AppHandle<R>) -> std::io::Result<PathBuf> {
    let current_exe = tauri::utils::platform::current_exe()?;
    Ok(app.env().appimage.map(PathBuf::from).unwrap_or(current_exe))
}
