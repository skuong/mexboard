use std::path::{Path, PathBuf};
use std::time::{Duration, SystemTime};

use tauri::{AppHandle, Manager};

/// How long a downloaded catalog is used before it is downloaded again.
const CATALOG_MAX_AGE: Duration = Duration::from_secs(24 * 60 * 60);

pub(super) fn cache_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_cache_dir()
        .map_err(|error| error.to_string())?
        .join("icons")
        .join("thesvg");
    std::fs::create_dir_all(&dir).map_err(|error| error.to_string())?;
    Ok(dir)
}

pub(super) async fn is_fresh(path: &Path) -> bool {
    let Ok(metadata) = tokio::fs::metadata(path).await else {
        return false;
    };
    metadata
        .modified()
        .ok()
        .and_then(|modified| SystemTime::now().duration_since(modified).ok())
        .is_some_and(|age| age < CATALOG_MAX_AGE)
}

/// Caching is an optimization: a failed write only means downloading again.
pub(super) async fn write_to_cache(path: &Path, contents: &[u8]) {
    if let Err(error) = tokio::fs::write(path, contents).await {
        log::debug!("Couldn't cache {}: {error}", path.display());
    }
}
