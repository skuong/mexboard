//! Settings > General > Downloads: shows the download folder, and lets the
//! user choose their own or go back to Downloads.

use serde::Serialize;
use std::path::PathBuf;
use tauri::{command, AppHandle};

use super::download_folder::{
    choose_folder, chosen_folder, downloads_folder, forget_chosen_folder,
};
use super::folder_picker::pick_folder;

#[derive(Clone, Debug, Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct DownloadFolder {
    /// The folder the user chose, or their Downloads folder.
    pub path: String,
    /// False until the user chooses a folder of their own.
    pub is_chosen: bool,
    /// The chosen folder was deleted or is on a drive that's gone.
    pub is_missing: bool,
}

#[command]
#[specta::specta]
pub fn download_folder(app: AppHandle) -> Result<DownloadFolder, String> {
    describe(&app)
}

/// Opens the folder picker and saves the pick. `None` if the user cancels.
#[command]
#[specta::specta]
pub async fn choose_download_folder(app: AppHandle) -> Result<Option<DownloadFolder>, String> {
    let current = describe(&app).ok().map(|folder| PathBuf::from(folder.path));
    let Some(folder) = pick_folder(&app, current).await else {
        return Ok(None);
    };
    choose_folder(&app, &folder)?;
    describe(&app).map(Some)
}

/// Goes back to saving in the Downloads folder.
#[command]
#[specta::specta]
pub fn reset_download_folder(app: AppHandle) -> Result<DownloadFolder, String> {
    forget_chosen_folder(&app)?;
    describe(&app)
}

fn describe(app: &AppHandle) -> Result<DownloadFolder, String> {
    let (folder, is_chosen) = match chosen_folder(app) {
        Some(folder) => (folder, true),
        None => (downloads_folder(app)?, false),
    };
    Ok(DownloadFolder {
        path: folder.to_string_lossy().into_owned(),
        is_chosen,
        is_missing: !folder.is_dir(),
    })
}
