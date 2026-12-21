//! The system's folder picker, shown over the main window.

use std::path::PathBuf;
use tauri::{AppHandle, Manager};
use tauri_plugin_dialog::DialogExt;
use tokio::sync::oneshot;

use crate::window::KeepShowingForDialog;

/// Asks the user for a folder, opening in `start_in`. `None` if they cancel.
pub async fn pick_folder(app: &AppHandle, start_in: Option<PathBuf>) -> Option<PathBuf> {
    let main_window = app.get_webview_window("main");
    // The picker takes focus, which would otherwise hide the window behind it.
    let _keep_showing = KeepShowingForDialog::start();

    let mut picker = app.dialog().file().set_title("Choose a download folder");
    if let Some(window) = &main_window {
        picker = picker.set_parent(window);
    }
    if let Some(folder) = start_in {
        picker = picker.set_directory(folder);
    }
    let (send_pick, picked) = oneshot::channel();
    picker.pick_folder(move |folder| {
        let _ = send_pick.send(folder);
    });
    let folder = picked.await.ok().flatten();

    if let Some(window) = &main_window {
        let _ = window.set_focus();
    }
    folder?.into_path().ok()
}
