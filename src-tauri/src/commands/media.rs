use crate::media::downloads::{
    fetch_to_file, file_extension, file_stem, media_download_folder, remove_old_downloads,
    write_drag_icon,
};
use serde::Serialize;
use sha2::{Digest, Sha256};
use std::path::PathBuf;

/// A downloaded media file and the small icon shown while dragging it.
#[derive(Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct DraggableMedia {
    pub file_path: String,
    pub icon_path: String,
}

/// Downloads a media URL (once per URL) into the user's cache folder and makes
/// a small PNG icon for the drag preview.
///
/// `file_name` (such as a GIF's slug) names the file that people receive when
/// it is pasted into a chat; without it a generic name is used.
#[tauri::command]
#[specta::specta]
pub async fn download_media(
    url: String,
    file_name: Option<String>,
) -> Result<DraggableMedia, String> {
    let parsed_url = url::Url::parse(&url).map_err(|error| format!("Invalid URL: {error}"))?;
    let downloads_folder = media_download_folder();
    remove_old_downloads(&downloads_folder);

    // One folder per URL, so the file inside can keep a readable name.
    let download_folder = downloads_folder.join(hex_prefix(&Sha256::digest(url.as_bytes())));
    tokio::fs::create_dir_all(&download_folder)
        .await
        .map_err(|error| error.to_string())?;
    let file_path = download_folder.join(format!(
        "{}.{}",
        file_stem(file_name.as_deref()),
        file_extension(&parsed_url)
    ));
    let icon_path = download_folder.join("drag-icon.png");

    if !tokio::fs::try_exists(&file_path).await.unwrap_or(false) {
        fetch_to_file(parsed_url, &file_path).await?;
    }
    if !tokio::fs::try_exists(&icon_path).await.unwrap_or(false) {
        let (media_path, thumbnail_path) = (file_path.clone(), icon_path.clone());
        // Decoding and resizing are CPU work: keep them off the async runtime.
        tokio::task::spawn_blocking(move || write_drag_icon(&media_path, &thumbnail_path))
            .await
            .map_err(|error| error.to_string())??;
    }

    Ok(DraggableMedia {
        file_path: path_to_string(file_path)?,
        icon_path: path_to_string(icon_path)?,
    })
}

/// The first 16 hex digits of a digest: plenty to keep folder names unique.
fn hex_prefix(digest: &[u8]) -> String {
    digest
        .iter()
        .take(8)
        .map(|byte| format!("{byte:02x}"))
        .collect()
}

fn path_to_string(path: PathBuf) -> Result<String, String> {
    path.into_os_string().into_string().map_err(|path| {
        format!(
            "Download path isn't valid UTF-8: {}",
            path.to_string_lossy()
        )
    })
}
