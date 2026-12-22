use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU64, Ordering};
use std::time::{Duration, SystemTime, UNIX_EPOCH};

/// Downloads older than this are deleted, so the folder doesn't keep every
/// GIF ever pasted or dragged.
const MAX_DOWNLOAD_AGE: Duration = Duration::from_secs(24 * 60 * 60);
const CLEANUP_INTERVAL: Duration = Duration::from_secs(60 * 60);

/// Where pasted and dragged media is downloaded to: the user's own cache
/// folder (`~/.cache/mexboard/media` on Linux), not the shared temp folder,
/// which other accounts on the computer can also write to.
pub fn media_download_folder() -> PathBuf {
    dirs::cache_dir()
        .unwrap_or_else(std::env::temp_dir)
        .join("mexboard")
        .join("media")
}

/// Deletes old downloads in the background, at most once an hour.
pub fn remove_old_downloads(folder: &Path) {
    static LAST_CLEANUP_SECS: AtomicU64 = AtomicU64::new(0);
    let now_secs = seconds_since_epoch(SystemTime::now());
    let last_secs = LAST_CLEANUP_SECS.load(Ordering::Relaxed);
    let is_due = now_secs.saturating_sub(last_secs) >= CLEANUP_INTERVAL.as_secs();
    if !is_due
        || LAST_CLEANUP_SECS
            .compare_exchange(last_secs, now_secs, Ordering::Relaxed, Ordering::Relaxed)
            .is_err()
    {
        return;
    }
    let folder = folder.to_path_buf();
    tokio::task::spawn_blocking(move || remove_entries_older_than(&folder, MAX_DOWNLOAD_AGE));
}

/// Removes each download (a folder per downloaded URL) last changed more than
/// `max_age` ago.
fn remove_entries_older_than(folder: &Path, max_age: Duration) {
    let Ok(entries) = std::fs::read_dir(folder) else {
        return;
    };
    let now = SystemTime::now();
    for entry in entries.flatten() {
        let is_old = entry
            .metadata()
            .and_then(|metadata| metadata.modified())
            .ok()
            .and_then(|modified| now.duration_since(modified).ok())
            .is_some_and(|age| age > max_age);
        if !is_old {
            continue;
        }
        let path = entry.path();
        let removed = if path.is_dir() {
            std::fs::remove_dir_all(&path)
        } else {
            std::fs::remove_file(&path)
        };
        if let Err(error) = removed {
            log::debug!("Couldn't delete {}: {error}", path.display());
        }
    }
}

fn seconds_since_epoch(time: SystemTime) -> u64 {
    time.duration_since(UNIX_EPOCH)
        .map_or(0, |since| since.as_secs())
}

#[cfg(test)]
mod tests {
    use super::remove_entries_older_than;
    use std::time::Duration;

    #[test]
    fn removes_only_downloads_older_than_the_limit() {
        let folder =
            std::env::temp_dir().join(format!("mexboard-media-test-{}", std::process::id()));
        let download = folder.join("abc123");
        std::fs::create_dir_all(&download).unwrap();
        std::fs::write(download.join("cat.gif"), b"gif").unwrap();

        remove_entries_older_than(&folder, Duration::from_secs(60));
        assert!(download.exists(), "a fresh download is kept");

        std::thread::sleep(Duration::from_millis(20));
        remove_entries_older_than(&folder, Duration::from_millis(1));
        assert!(!download.exists(), "an old download is removed");

        std::fs::remove_dir_all(&folder).unwrap();
    }
}
