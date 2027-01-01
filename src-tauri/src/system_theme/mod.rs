#[cfg(target_os = "linux")]
mod portal;

use tauri::AppHandle;

#[tauri::command]
#[specta::specta]
pub fn get_system_theme() -> Option<String> {
    #[cfg(target_os = "linux")]
    return portal::read_theme().map(str::to_owned);

    #[cfg(not(target_os = "linux"))]
    return None;
}

pub fn watch(app: &AppHandle) {
    #[cfg(target_os = "linux")]
    portal::watch_theme(app.clone());
    #[cfg(not(target_os = "linux"))]
    let _ = app;
}
