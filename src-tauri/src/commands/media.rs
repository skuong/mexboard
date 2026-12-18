use serde::Serialize;
use sha2::{Digest, Sha256};
use std::path::{Path, PathBuf};
use std::sync::Once;
use std::time::{Duration, SystemTime};

const DOWNLOAD_TIMEOUT: Duration = Duration::from_secs(15);
/// Downloads older than this are deleted, so the folder doesn't keep every
/// GIF ever pasted or dragged.
const MAX_DOWNLOAD_AGE: Duration = Duration::from_secs(24 * 60 * 60);
const ICON_SIZE: u32 = 64;
/// Used when the URL doesn't end in a usable file extension.
const DEFAULT_EXTENSION: &str = "gif";

/// A downloaded media file and the small icon shown while dragging it.
#[derive(Serialize, specta::Type)]
#[serde(rename_all = "camelCase")]
pub struct DraggableMedia {
    pub file_path: String,
    pub icon_path: String,
}

/// Downloads a media URL to a temporary file (once per URL) and makes a small
/// PNG icon for the drag preview.
#[tauri::command]
#[specta::specta]
pub async fn download_media_to_temp(url: String) -> Result<DraggableMedia, String> {
    let parsed_url = url::Url::parse(&url).map_err(|error| format!("Invalid URL: {error}"))?;
    let temp_dir = media_download_folder();
    tokio::fs::create_dir_all(&temp_dir)
        .await
        .map_err(|error| error.to_string())?;
    remove_old_downloads_once(&temp_dir);

    let name = hex_prefix(&Sha256::digest(url.as_bytes()));
    let file_path = temp_dir.join(format!("{name}.{}", file_extension(&parsed_url)));
    let icon_path = temp_dir.join(format!("{name}_icon.png"));

    if !tokio::fs::try_exists(&file_path).await.unwrap_or(false) {
        download(parsed_url, &file_path).await?;
    }
    if !tokio::fs::try_exists(&icon_path).await.unwrap_or(false) {
        let (media_path, thumbnail_path) = (file_path.clone(), icon_path.clone());
        // Decoding and resizing are CPU work: keep them off the async runtime.
        tokio::task::spawn_blocking(move || write_icon(&media_path, &thumbnail_path))
            .await
            .map_err(|error| error.to_string())??;
    }

    Ok(DraggableMedia {
        file_path: path_to_string(file_path)?,
        icon_path: path_to_string(icon_path)?,
    })
}

async fn download(url: url::Url, destination: &Path) -> Result<(), String> {
    let client = reqwest::Client::builder()
        .timeout(DOWNLOAD_TIMEOUT)
        .build()
        .map_err(|error| error.to_string())?;
    let bytes = client
        .get(url)
        .send()
        .await
        .and_then(reqwest::Response::error_for_status)
        .map_err(|error| format!("Download failed: {error}"))?
        .bytes()
        .await
        .map_err(|error| format!("Download failed: {error}"))?;
    tokio::fs::write(destination, &bytes)
        .await
        .map_err(|error| error.to_string())
}

/// Deletes old downloads in the background, once per run of the app.
/// Where dragged and pasted GIFs and media are downloaded to.
pub fn media_download_folder() -> PathBuf {
    std::env::temp_dir().join("mexboard-drag")
}

fn remove_old_downloads_once(temp_dir: &Path) {
    static CLEANUP: Once = Once::new();
    CLEANUP.call_once(|| {
        let temp_dir = temp_dir.to_path_buf();
        tokio::task::spawn_blocking(move || remove_files_older_than(&temp_dir, MAX_DOWNLOAD_AGE));
    });
}

fn remove_files_older_than(dir: &Path, max_age: Duration) {
    let Ok(entries) = std::fs::read_dir(dir) else {
        return;
    };
    let now = SystemTime::now();
    for entry in entries.flatten() {
        let is_old_file = entry.metadata().is_ok_and(|metadata| {
            metadata.is_file()
                && metadata
                    .modified()
                    .ok()
                    .and_then(|modified| now.duration_since(modified).ok())
                    .is_some_and(|age| age > max_age)
        });
        if is_old_file {
            if let Err(error) = std::fs::remove_file(entry.path()) {
                log::debug!("Couldn't delete {}: {error}", entry.path().display());
            }
        }
    }
}

/// Writes a thumbnail of the media's first frame, or a blank 1x1 icon if it
/// can't be decoded, so dragging still works.
fn write_icon(media: &Path, icon: &Path) -> Result<(), String> {
    let thumbnail = image::ImageReader::open(media)
        .and_then(|reader| reader.with_guessed_format())
        .map_err(|error| error.to_string())
        .and_then(|reader| reader.decode().map_err(|error| error.to_string()))
        .map(|image| image.thumbnail(ICON_SIZE, ICON_SIZE));
    let saved = match thumbnail {
        Ok(thumbnail) => thumbnail.save(icon),
        Err(error) => {
            log::debug!("Using a blank drag icon for {}: {error}", media.display());
            image::RgbaImage::new(1, 1).save(icon)
        }
    };
    saved.map_err(|error| error.to_string())
}

/// The extension of the URL's last path segment, lowercased, if it looks like
/// one (short and alphanumeric); otherwise the default.
fn file_extension(url: &url::Url) -> String {
    url.path_segments()
        .and_then(|mut segments| segments.next_back())
        .and_then(|file_name| Path::new(file_name).extension())
        .and_then(|extension| extension.to_str())
        .filter(|extension| {
            extension.len() <= 5
                && extension
                    .chars()
                    .all(|character| character.is_ascii_alphanumeric())
        })
        .map_or_else(|| DEFAULT_EXTENSION.to_string(), str::to_ascii_lowercase)
}

/// The first 16 hex digits of a digest: plenty to keep file names unique.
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
            "Temporary path isn't valid UTF-8: {}",
            path.to_string_lossy()
        )
    })
}

#[cfg(test)]
mod tests {
    use super::{file_extension, remove_files_older_than};
    use std::time::Duration;

    #[test]
    fn removes_only_files_older_than_the_limit() {
        let dir = std::env::temp_dir().join(format!("mexboard-media-test-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let file = dir.join("fresh.gif");
        std::fs::write(&file, b"gif").unwrap();

        remove_files_older_than(&dir, Duration::from_secs(60));
        assert!(file.exists(), "a fresh file is kept");

        std::thread::sleep(Duration::from_millis(20));
        remove_files_older_than(&dir, Duration::from_millis(1));
        assert!(!file.exists(), "an old file is removed");

        std::fs::remove_dir_all(&dir).unwrap();
    }

    fn extension_of(url: &str) -> String {
        file_extension(&url::Url::parse(url).unwrap())
    }

    #[test]
    fn uses_the_last_segments_extension() {
        assert_eq!(
            extension_of("https://example.com/media/cat.GIF?size=2"),
            "gif"
        );
        assert_eq!(extension_of("https://example.com/a.b/clip.mp4"), "mp4");
    }

    #[test]
    fn falls_back_when_there_is_no_usable_extension() {
        assert_eq!(extension_of("https://example.com/media/abc"), "gif");
        assert_eq!(extension_of("https://example.com/"), "gif");
        assert_eq!(
            extension_of("https://example.com/file.not-an-extension"),
            "gif"
        );
    }
}
