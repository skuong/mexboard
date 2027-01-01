pub mod commands;
#[cfg(target_os = "linux")]
mod cosmic_actions_list;
#[cfg(target_os = "linux")]
mod cosmic_files;
mod setting;

pub use setting::is_on;
use tauri::AppHandle;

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
