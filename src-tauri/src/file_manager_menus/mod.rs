//! "Send to device" in file managers' right-click menus. Each entry runs
//! `mexboard send` with the selected files, which opens the Send dialog.
//! Only COSMIC Files has one for now.

pub mod commands;
#[cfg(target_os = "linux")]
mod cosmic_actions_list;
#[cfg(target_os = "linux")]
mod cosmic_files;
mod setting;

pub use setting::is_on;
use tauri::AppHandle;

/// Adds or removes the entries to match the setting. Run at start-up, so an
/// entry keeps pointing at Mexboard when it moves, such as a new AppImage.
pub fn sync(app: &AppHandle) {
    if let Err(error) = apply(app, is_on(app)) {
        log::warn!("Failed to update file manager menus: {error}");
    }
}

pub fn set_is_on(app: &AppHandle, is_on: bool) -> Result<(), String> {
    setting::set(app, is_on)?;
    apply(app, is_on)
}

fn apply(app: &AppHandle, is_on: bool) -> Result<(), String> {
    #[cfg(target_os = "linux")]
    if is_on {
        cosmic_files::add_send_action(app)?;
    } else {
        cosmic_files::remove_send_action(app)?;
    }
    #[cfg(not(target_os = "linux"))]
    let _ = (app, is_on);
    Ok(())
}
