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
    pub path: String,
    pub is_chosen: bool,
    pub is_missing: bool,
}

#[command]
#[specta::specta]
pub fn download_folder(app: AppHandle) -> Result<DownloadFolder, String> {
    describe(&app)
}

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
